# No Family Library

A Decky Loader plugin for Steam Deck Gaming Mode. It filters games borrowed through Steam Families out of Home’s Recent Games carousel. The remaining tiles keep Steam’s ordering. Borrowed games are still playable from Library.

## Install

1. Copy `out/no-family-library.zip` to the Steam Deck.
2. In Gaming Mode, open Decky settings and enable Developer Mode.
3. In Decky’s Developer settings, select **Install Plugin from ZIP File** and choose the ZIP.
4. Open Home. If Home was already open, visit Library and return to Home.

The filter starts enabled. To change it, open **No Family Library** in Decky, change **Hide Family Library games**, and reopen Home.

## Build

Run `npm ci`, then `npm run check` and `npm run package`. Packaging requires the `zip` command.

## Verify on Steam Deck

Play a borrowed game and a personally owned game so both would appear in Recents. With the filter enabled, confirm that the borrowed game is absent from Home, that the owned game remains visible, and that the borrowed game is still accessible from Library. Disable the filter and revisit Home to confirm that the borrowed tile returns. Check a personally owned title with multiple family copies if available.

The plugin uses Steam’s internal Home carousel and ownership data. Test it in Gaming Mode after a Steam client update if filtering stops working.
