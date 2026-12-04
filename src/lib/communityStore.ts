import type {User} from 'firebase/auth';
import {
  collection,
  doc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  deleteDoc,
  where,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import {db, handleFirestoreError, OperationType} from './firebase.ts';
import type {
  EnrichedGame,
  GameBookmarkRecord,
  GameReviewRecord,
  GameStatsRecord,
  StoreProvider,
} from '../types/game.ts';

function toMillis(ts: Timestamp | Date | number | undefined | null): number {
  if (!ts) return Date.now();
  if (typeof ts === 'number') return ts;
  if (ts instanceof Date) return ts.getTime();
  if (typeof (ts as Timestamp).toMillis === 'function') {
    return (ts as Timestamp).toMillis();
  }
  return Date.now();
}

export async function syncUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}`;
  const displayName = (user.displayName || 'Player').trim().slice(0, 80) || 'Player';
  const photoURL = (user.photoURL || '').slice(0, 500);
  try {
    await setDoc(
      doc(db, 'users', user.uid),
      {
        uid: user.uid,
        displayName,
        photoURL,
        updatedAt: serverTimestamp(),
      },
      {merge: true}
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function subscribeAllGameStats(
  onData: (statsMap: Record<number, GameStatsRecord>) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = 'gameStats';
  const q = query(collection(db, path), where('ratingCount', '>=', 0));
  return onSnapshot(
    q,
    (snapshot) => {
      const next: Record<number, GameStatsRecord> = {};
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        if (typeof d.gameId === 'number') {
          next[d.gameId] = {
            gameId: d.gameId,
            ratingSum: Number(d.ratingSum) || 0,
            ratingCount: Number(d.ratingCount) || 0,
            averageRating: Number(d.averageRating) || 0,
          };
        }
      });
      onData(next);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export function subscribeGameReviews(
  gameId: number,
  onData: (reviews: GameReviewRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `gameStats/${gameId}/reviews`;
  const q = query(collection(db, 'gameStats', String(gameId), 'reviews'), where('rating', '>=', 1));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: GameReviewRecord[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        list.push({
          id: docSnap.id,
          userId: String(d.userId || docSnap.id),
          gameId: Number(d.gameId || gameId),
          authorName: String(d.authorName || 'Player'),
          authorPhoto: String(d.authorPhoto || ''),
          rating: Number(d.rating || 5),
          comment: String(d.comment || ''),
          storefront: (d.storefront as StoreProvider) || 'direct',
          createdAtMs: toMillis(d.createdAt as Timestamp | undefined),
          updatedAtMs: toMillis(d.updatedAt as Timestamp | undefined),
        });
      });
      list.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
      onData(list);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export function subscribeUserBookmarks(
  userId: string,
  onData: (bookmarks: GameBookmarkRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `users/${userId}/bookmarks`;
  const q = query(collection(db, 'users', userId, 'bookmarks'), where('userId', '==', userId));
  return onSnapshot(
    q,
    (snapshot) => {
      const list: GameBookmarkRecord[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        list.push({
          userId: String(d.userId || userId),
          gameId: Number(d.gameId || docSnap.id),
          title: String(d.title || ''),
          genre: String(d.genre || ''),
          thumbnail: String(d.thumbnail || ''),
          gameUrl: String(d.gameUrl || ''),
          savedAtMs: toMillis(d.savedAt as Timestamp | undefined),
        });
      });
      list.sort((a, b) => b.savedAtMs - a.savedAtMs);
      onData(list);
    },
    (error) => {
      if (onError) {
        onError(error);
      } else {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    }
  );
}

export async function toggleUserBookmark(
  user: User,
  game: EnrichedGame,
  isSaved: boolean
): Promise<boolean> {
  const path = `users/${user.uid}/bookmarks/${game.id}`;
  const bookmarkRef = doc(db, 'users', user.uid, 'bookmarks', String(game.id));

  if (isSaved) {
    try {
      await deleteDoc(bookmarkRef);
      return false;
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  } else {
    await syncUserProfile(user);
    try {
      await setDoc(bookmarkRef, {
        userId: user.uid,
        gameId: game.id,
        title: game.title.slice(0, 140),
        genre: (game.genre || 'PC Game').slice(0, 60),
        thumbnail: (game.thumbnail || '').slice(0, 500),
        gameUrl: (game.game_url || '').slice(0, 500),
        savedAt: serverTimestamp(),
      });
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }
}

export async function submitGameReview(
  user: User,
  gameId: number,
  input: {
    rating: number;
    comment: string;
    storefront: StoreProvider;
  }
): Promise<void> {
  const rating = Math.max(1, Math.min(5, Math.round(input.rating)));
  const comment = input.comment.trim().slice(0, 600);
  const storefront: StoreProvider = ['direct', 'epic', 'steam', 'browser'].includes(input.storefront)
    ? input.storefront
    : 'direct';
  const authorName = (user.displayName || 'Player').trim().slice(0, 80) || 'Player';
  const authorPhoto = (user.photoURL || '').slice(0, 500);

  const statsRef = doc(db, 'gameStats', String(gameId));
  const reviewRef = doc(db, 'gameStats', String(gameId), 'reviews', user.uid);
  const path = `gameStats/${gameId}/reviews/${user.uid}`;

  try {
    await runTransaction(db, async (tx) => {
      const statsSnap = await tx.get(statsRef);
      const reviewSnap = await tx.get(reviewRef);

      if (!statsSnap.exists()) {
        tx.set(statsRef, {
          gameId,
          ratingSum: rating,
          ratingCount: 1,
          averageRating: rating,
          updatedAt: serverTimestamp(),
        });
        tx.set(reviewRef, {
          userId: user.uid,
          gameId,
          authorName,
          authorPhoto,
          rating,
          comment,
          storefront,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else if (!reviewSnap.exists()) {
        const prev = statsSnap.data();
        const nextSum = (Number(prev.ratingSum) || 0) + rating;
        const nextCount = (Number(prev.ratingCount) || 0) + 1;
        tx.update(statsRef, {
          ratingSum: nextSum,
          ratingCount: nextCount,
          averageRating: Number((nextSum / nextCount).toFixed(2)),
          updatedAt: serverTimestamp(),
        });
        tx.set(reviewRef, {
          userId: user.uid,
          gameId,
          authorName,
          authorPhoto,
          rating,
          comment,
          storefront,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        const prevStats = statsSnap.data();
        const prevReview = reviewSnap.data();
        const oldRating = Number(prevReview.rating) || 0;
        const nextSum = (Number(prevStats.ratingSum) || 0) - oldRating + rating;
        const count = Math.max(1, Number(prevStats.ratingCount) || 1);
        tx.update(statsRef, {
          ratingSum: nextSum,
          ratingCount: count,
          averageRating: Number((nextSum / count).toFixed(2)),
          updatedAt: serverTimestamp(),
        });
        tx.update(reviewRef, {
          authorName,
          authorPhoto,
          rating,
          comment,
          storefront,
          updatedAt: serverTimestamp(),
        });
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteGameReview(user: User, gameId: number): Promise<void> {
  const statsRef = doc(db, 'gameStats', String(gameId));
  const reviewRef = doc(db, 'gameStats', String(gameId), 'reviews', user.uid);
  const path = `gameStats/${gameId}/reviews/${user.uid}`;

  try {
    await runTransaction(db, async (tx) => {
      const statsSnap = await tx.get(statsRef);
      const reviewSnap = await tx.get(reviewRef);
      if (!statsSnap.exists() || !reviewSnap.exists()) return;

      const prevStats = statsSnap.data();
      const oldRating = Number(reviewSnap.data().rating) || 0;
      const nextCount = Math.max(0, (Number(prevStats.ratingCount) || 0) - 1);
      const nextSum = nextCount === 0 ? 0 : Math.max(0, (Number(prevStats.ratingSum) || 0) - oldRating);
      const nextAvg = nextCount === 0 ? 0 : Number((nextSum / nextCount).toFixed(2));

      tx.update(statsRef, {
        ratingSum: nextSum,
        ratingCount: nextCount,
        averageRating: nextAvg,
        updatedAt: serverTimestamp(),
      });
      tx.delete(reviewRef);
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
