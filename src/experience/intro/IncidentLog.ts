import { incident } from '@/data/studioIncident';

export interface LogDom {
  status: HTMLElement;
  count: HTMLElement;
  lines: HTMLElement;
  wire: HTMLElement;
}

/**
 * Drives the studio status strip inside the intro timeline.
 */
export class IncidentLog {
  private readonly dom: LogDom;
  private logged = new Set<string>();
  private resolved = false;
  private lastP = -1;
  private lastStatus = '';

  constructor(dom: LogDom) {
    this.dom = dom;
  }

  reset() {
    this.logged.clear();
    this.resolved = false;
    this.lastP = -1;
    this.lastStatus = '';
    this.dom.lines.textContent = '';
    for (const text of incident.initial) {
      this.push(text, text.startsWith('!') ? 'alert' : undefined);
    }
    this.setStatus(incident.statuses.down);
    this.dom.count.textContent = `0/${incident.wireLogs.length} ${incident.countUnit}`;
    this.dom.wire.style.setProperty('--p', '0');
  }

  setProgress(p: number) {
    if (Math.abs(p - this.lastP) < 0.005) return;
    this.lastP = p;
    this.dom.wire.style.setProperty('--p', p.toFixed(3));
    if (!this.resolved && p > 0.04) this.setStatus(incident.statuses.recovering);
  }

  wireUp(index: number, upCount: number, total: number) {
    const label = incident.wireLogs[index] ?? `aligned > layer ${index + 1}`;
    if (!this.logged.has(label)) {
      this.logged.add(label);
      this.push(`✓ ${label}`, 'ok');
    }
    this.dom.count.textContent = `${upCount}/${total} ${incident.countUnit}`;
  }

  resolve() {
    if (this.resolved) return;
    this.resolved = true;
    this.setStatus(incident.statuses.up);
    this.dom.wire.style.setProperty('--p', '1');
    this.push(`● ${incident.recoveredLog}`, 'resolved');
  }

  private setStatus(status: string) {
    if (status === this.lastStatus) return;
    this.lastStatus = status;
    this.dom.status.dataset.status = status;
    this.dom.status.textContent = status;
  }

  private push(text: string, tone?: 'alert' | 'ok' | 'resolved') {
    const p = document.createElement('p');
    p.className = 'intro-term__line' + (tone ? ` is-${tone}` : '');
    p.textContent = text;
    p.style.setProperty('--n', String(Math.max(12, text.length)));
    this.dom.lines.appendChild(p);
  }
}
