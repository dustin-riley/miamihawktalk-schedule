import { apiInitializer } from "discourse/lib/api";
import UpcomingGames from "../components/upcoming-games";

export default apiInitializer((api) => {
  if (!settings.enabled_on_mobile && api.container.lookup("service:site").mobileView) {
    return;
  }

  // Verified against Discourse source 2026-07-19: this outlet lives in
  // frontend/discourse/app/components/sidebar.gjs, inside <nav id="d-sidebar">,
  // below the nav sections and above the switch-panel buttons and footer.
  // `below-sidebar-sections` (this plan's original guess) does not exist.
  api.renderInOutlet("after-sidebar-sections", UpcomingGames);
});
