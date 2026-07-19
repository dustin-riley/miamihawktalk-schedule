import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { on } from "@ember/modifier";
import { i18n } from "discourse-i18n";
import { themePrefix } from "virtual:theme";
import { fetchSchedule } from "../lib/schedule-data";
import { formatWhen, prefixFor, sportLabel } from "../lib/format-event";

export default class UpcomingGames extends Component {
  @tracked events = [];

  constructor() {
    super(...arguments);
    this.load();
  }

  async load() {
    try {
      const events = await fetchSchedule();
      this.events = events.slice(0, settings.games_shown);
    } catch {
      // Silence is the designed failure mode: an error box parked in the
      // sidebar for the length of an outage is worse than showing nothing.
      this.events = [];
    }
  }

  get hasEvents() {
    return this.events.length > 0;
  }

  row = (event) => ({
    ...event,
    prefix: prefixFor(event),
    sportLabel: sportLabel(event.sport),
    when: formatWhen(event),
  });

  hideLogo(domEvent) {
    domEvent.target.style.display = "none";
  }

  <template>
    {{#if this.hasEvents}}
      <div class="mht-schedule">
        <h3 class="mht-schedule__title">{{i18n (themePrefix "title")}}</h3>

        <ul class="mht-schedule__list">
          {{#each this.events as |event|}}
            {{#let (this.row event) as |row|}}
              <li class="mht-schedule__item">
                <a
                  class="mht-schedule__link"
                  href={{row.url}}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {{#if row.opponent_logo}}
                    <img
                      class="mht-schedule__logo"
                      src={{row.opponent_logo}}
                      alt=""
                      loading="lazy"
                      {{on "error" this.hideLogo}}
                    />
                  {{/if}}

                  <span class="mht-schedule__detail">
                    <span class="mht-schedule__matchup">
                      <span class="mht-schedule__prefix">{{row.prefix}}</span>
                      {{row.opponent}}
                    </span>
                    <span class="mht-schedule__meta">
                      {{row.sportLabel}}
                      &middot;
                      {{row.when}}
                    </span>
                  </span>
                </a>
              </li>
            {{/let}}
          {{/each}}
        </ul>

        <a
          class="mht-schedule__all"
          href="https://miamiredhawks.com/calendar.aspx"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{i18n (themePrefix "full_schedule")}}
        </a>
      </div>
    {{/if}}
  </template>
}
