// Amis du classement : lus/écrits dans les préférences de cet appareil.
import { findRank, upsertFriend, type RankCard } from '../../core/ranking';
import { loadPrefs, updatePrefs } from '../../storage/prefs';

export function loadFriends(): RankCard[] {
  return loadPrefs(localStorage).friends;
}

/** Ajoute l'ami trouvé dans le texte ; renvoie sa carte, ou null si rien de lisible. */
export function addFriendFrom(text: string): RankCard | null {
  const card = findRank(text);
  if (!card) return null;
  updatePrefs(localStorage, { friends: upsertFriend(loadFriends(), card) });
  return card;
}

export function removeFriend(name: string): RankCard[] {
  const friends = loadFriends().filter((f) => f.name !== name);
  updatePrefs(localStorage, { friends });
  return friends;
}
