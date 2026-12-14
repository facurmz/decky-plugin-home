interface Overview {
  owner_account_id?: number | string;
  BIsBorrowed?(): boolean;
  BIsOwnedByAnotherUser?(): boolean;
}

interface SteamStores {
  App?: { m_CurrentUser?: { strSteamID?: string } };
  appStore?: { GetAppOverviewByAppID?(id: number): Overview | undefined };
  collectionStore?: {
    myGamesCollection?: { apps?: { has(id: number): boolean } };
    BIncludeInFamilyGroupCollection?(app: Overview): boolean;
  };
}

function accountId(steamId: unknown): number | undefined {
  if (typeof steamId !== "string" || !/^\d{17}$/.test(steamId)) return;
  const id = BigInt(steamId) - 76561197960265728n;
  if (id > 0n && id <= 0xffffffffn) return Number(id);
  return undefined;
}

export function isFamilyOnly(id: number, steam: SteamStores): boolean {
  const app = steam.appStore?.GetAppOverviewByAppID?.(id);
  if (!app) return false;

  const ownCollection = steam.collectionStore?.myGamesCollection?.apps;
  const personallyOwned = ownCollection?.has?.(id);
  const self = accountId(steam.App?.m_CurrentUser?.strSteamID);
  const owner = Number(app.owner_account_id);
  if (personallyOwned || owner === self) return false;

  // BIsOwned can also be true for a borrowed license.
  if (app.BIsBorrowed?.() || app.BIsOwnedByAnotherUser?.()) return true;
  if (self !== undefined && Number.isInteger(owner) && owner > 0 && owner <= 0xffffffff) {
    return true;
  }
  return personallyOwned === false &&
    steam.collectionStore?.BIncludeInFamilyGroupCollection?.(app) === true;
}
