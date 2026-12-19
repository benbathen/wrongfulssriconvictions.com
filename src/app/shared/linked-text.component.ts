import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

interface LinkRule {
  pattern: RegExp;
  route: string;
  alwaysLink?: boolean;
}

interface TextSegment {
  text: string;
  route: string | null;
}

const LINK_RULES: LinkRule[] = [
  { pattern: /\bakathisia\b/gi, route: '/akathisia', alwaysLink: true },
  { pattern: /\btardive\s+dysk(?:i|e)nesia\b/gi, route: '/tardive-dyskinesia', alwaysLink: true },
  {
    pattern: /\b(?:medically[- ]induced\s+tremor|drug[- ]induced\s+tremor)\b/gi,
    route: '/medically-induced-tremor',
    alwaysLink: true
  },
  {
    pattern:
      /\b(?:CYP\s?450|cytochrome\s+P450|DNA\s+evidence|pharmacogenomics?|pharmacogenetics?)\b/gi,
    route: '/dna-evidence',
    alwaysLink: true
  },
  { pattern: /\bFo?rrest\s+Laboratories\b|\bForest\s+Laboratories\b/gi, route: '/forrest' },
  { pattern: /\b(?:Dr\.?\s+)?Carolyn\s+(?:Francis\s+)?Jacobs\b/gi, route: '/carolyn-jacobs' },
  { pattern: /\b(?:Cal\.?\s+)?(?:Penal\s+Code\s*§?\s*422(?:\(a\))?|PC\s*422|involuntary\s+intoxication)\b/gi, route: '/law' },
  { pattern: /\bjudicial\s+misconduct\b/gi, route: '/judicial-misconduct' },
  { pattern: /\b(?:false\s+testimony|perjured\s+testimony|perjury)\b/gi, route: '/false-testimony' },
  { pattern: /\bFDA\s+(?:advisory\s+|open\s+)?hearings?\b/gi, route: '/fda-hearing-videos' },
  { pattern: /\b(?:FDA\s+statistics|FAERS)\b/gi, route: '/fda-statistics' },
  { pattern: /\bhabeas\s+(?:corpus|petition)\b/gi, route: '/state-habeas-petition' },
  { pattern: /\bRob\s+Bonta\b/gi, route: '/rob-bonta' },
  { pattern: /\bLondon\s+Gadd\b/gi, route: '/london-gadd' },
  { pattern: /\bLindsay\s+Clancy\b/gi, route: '/patients/lindsay-clancy' },
  { pattern: /\bAndrea\s+Yates\b/gi, route: '/patients/andrea-yates' },
  { pattern: /\bLaura\s+Wenke\b/gi, route: '/patients/laura-wenke' },
  { pattern: /\bJason\s+Hoffman\b/gi, route: '/patients/jason-hoffman' },
  { pattern: /\bMarci\s+Webber\b/gi, route: '/marci-webber' },
  { pattern: /\bKatinka\s+Blackford[- ]Newman\b/gi, route: '/katinka-blackford-newman' }
];

@Component({
  selector: 'app-linked-text',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@for (seg of segments(); track $index) {@if (seg.route) {<a class="site-link" [routerLink]="seg.route">{{ seg.text }}</a>} @else {{{ seg.text }}}}`
})
export class LinkedTextComponent {
  readonly text = input<string>('');
  readonly excludeRoute = input<string>('');

  readonly segments = computed<TextSegment[]>(() => {
    const source = this.text();
    if (!source) {
      return [];
    }

    const excluded = this.excludeRoute().trim().toLowerCase();
    const activeRules = LINK_RULES.filter((r) => r.route.toLowerCase() !== excluded);

    // Collect non-overlapping matches prioritizing earliest position, then longest match
    const candidates: Array<{ start: number; end: number; route: string; alwaysLink: boolean }> = [];
    for (const rule of activeRules) {
      const re = new RegExp(rule.pattern.source, rule.pattern.flags);
      let m: RegExpExecArray | null;
      while ((m = re.exec(source)) !== null) {
        if (m[0].length === 0) break;
        candidates.push({
          start: m.index,
          end: m.index + m[0].length,
          route: rule.route,
          alwaysLink: !!rule.alwaysLink
        });
      }
    }

    if (candidates.length === 0) {
      return [{ text: source, route: null }];
    }

    candidates.sort((a, b) => a.start - b.start || b.end - b.start - (a.end - a.start));

    const chosen: typeof candidates = [];
    const routeUsed = new Set<string>();
    let cursor = 0;

    for (const c of candidates) {
      if (c.start < cursor) continue;
      if (!c.alwaysLink && routeUsed.has(c.route)) continue;
      chosen.push(c);
      routeUsed.add(c.route);
      cursor = c.end;
    }

    const result: TextSegment[] = [];
    let pos = 0;
    for (const c of chosen) {
      if (c.start > pos) {
        result.push({ text: source.slice(pos, c.start), route: null });
      }
      result.push({ text: source.slice(c.start, c.end), route: c.route });
      pos = c.end;
    }
    if (pos < source.length) {
      result.push({ text: source.slice(pos), route: null });
    }
    return result;
  });
}
