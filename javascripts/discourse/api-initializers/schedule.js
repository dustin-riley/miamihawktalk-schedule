import { apiInitializer } from "discourse/lib/api";
import UpcomingGames from "../components/upcoming-games";

export default apiInitializer((api) => {
  if (!settings.enabled_on_mobile && api.container.lookup("service:site").mobileView) {
    return;
  }

  // Verified against Discourse v2026.7.0-latest: this outlet lives in
  // frontend/discourse/app/components/sidebar.gjs, inside <nav id="d-sidebar">,
  // directly above the nav sections — so the block renders first in the sidebar.
  // The sibling `after-sidebar-sections` puts it last instead; that was the
  // original placement. `below-sidebar-sections` does not exist.
  api.renderInOutlet("before-sidebar-sections", UpcomingGames);
});
