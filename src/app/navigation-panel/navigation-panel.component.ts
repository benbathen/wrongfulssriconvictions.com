import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, OnInit } from '@angular/core';
import { Route, Router, RouterModule, NavigationStart, NavigationEnd, NavigationError } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { FaersServiceService } from '../faers-service.service';
import { SiteSearchComponent } from '../shared/site-search.component';

const SITE_URL = 'https://www.wrongfulssriconvictions.com';

const MENU_ROUTE_GROUPS: Record<string, string[]> = {
  litigation: [
    '/',
    '/introduction',
    '/wrongful_convictions',
    '/ssris-illegal',
    '/law',
    '/immediate',
    '/transcript',
    '/state-habeas-petition',
    '/results',
    '/judicial-analysis'
  ],
  evidence: [
    '/web-poll',
    '/dna-evidence',
    '/dna_evidence',
    '/timeline',
    '/false-testimony',
    '/false_testimony',
    '/frim',
    '/judicial-misconduct',
    '/carolyn-jacobs'
  ],
  movements: [
    '/akathisia',
    '/tardive-dyskinesia',
    '/tardive-dyskenisia',
    '/medically-induced-tremor',
    '/medically_induced_tremor'
  ],
  fda: [
    '/fda-statistics',
    '/fda-hearing-transcript',
    '/fda-detailed-reports',
    '/fda-hearing-videos'
  ],
  patients: [
    '/katinka-blackford-newman',
    '/marci-webber',
    '/marci_webber',
    '/london-gadd',
    '/other-patients',
    '/patients'
  ],
  documentaries: [
    '/medicating-normal',
    '/medicating_normal',
    '/prescription-for-murder',
    '/prescription_for_murder',
    '/interview'
  ],
  other: [
    '/scientific-research',
    '/links',
    '/gofundme',
    '/contact',
    '/forrest',
    '/rob-bonta',
    '/stories',
    '/comments',
    '/us-vs-forest',
    '/usvsforest'
  ]
};

@Component({
  selector: 'app-navigation-panel',
  imports: [RouterModule, MatIconModule, SiteSearchComponent],
  templateUrl: './navigation-panel.component.html',
  styleUrls: ['./navigation-panel.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown)': 'onGlobalKeydown($event)'
  }
})
export class NavigationPanelComponent implements OnInit {

  public routes = new Set<string>();
  public displayRoutes = new Array<string>();
  public subtitle = "Every year thousand of people commit suicide, homicide and other acts of violence after being prescribed antidepressants. This site is dedicated to those that are still alive, and the courts mishandling of their cases.";
  public subtitleArray: string[];
  public cell = false;
  public mobileMenuOpen = false;
  public searchOpen = false;
  public openMenuKey: string | null = null;
  public activeMenuKey: string | null = 'litigation';
  public facebookShareUrl =
    'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(`${SITE_URL}/`);

  constructor(
    private router: Router,
    public service: FaersServiceService,
    private elRef: ElementRef,
    private cdr: ChangeDetectorRef
  ) {
    this.subtitleArray = [
      'Getting Patients Addicted To An Amphetamine-Like Stimulant That Causes Mania, Acute Psychosis, Homicidal Ideation, Aggression And Hostility, And Imprisonment Or Death Won’t Cheer Anybody Up',
      'Second Operator:  Police department.  Crespi:  Yeah.  I just killed my two daughters.  Operator:  You just what? Crespi:  I just killed my two daughters. -David Crespi 911 Phone Call Transcript',
      "These Are Real People. You Know, These Murders And Things Are Senseless. It's Time To Put A Stop To It.   -Tucker Moneymaker 1991 Fda Hearing On The Safety And Efficacy Of Ssri Antidepressants",
      "After Being On Prozac For 21 Days, My Wife Shot And Killed Both Of These Two Boys Right Here. She Turned The Gun To Herself And Shot Herself Twice. Now She's In Jail For Murder. -Tucker Moneymaker Fda Hearing 1991",
      'Please Remove These Dangerous Drugs From The Market',
      'Acts Of Violence Towards Others Are A Genuine And Serious Adverse Drug Event Associated With A Relatively Small Group Of Drugs. Varenicline, Which Increases The Availability Of Dopamine, And Antidepressants With Serotonergic Effects Were The Most Strongly And Consistently Implicated Drugs.',
      'Dopaminergic Agonists, Benzodiazepines And Serotoninergic Antidepressants Are The Main Pharmacological Classes Able To Induce Aggressive Behaviour. This Study Also Emphasises The Putative Role Of Other Drugs Less Known To Be Involved In Such Adr.',
      'Aggression Collectively Refers To, Unless Otherwise Specified, Suicide, Homicide, And Other Forms Of Violence.  -Fda Pediatric Postmarketing Pharmacovigilance And Drug Utilization Review, Date: November 22, 2017',
      'I Will Neither Give A Deadly Drug To Anybody Who Asked For It, Nor Will I Make A Suggestion To This Effect. -The Hippocratic Oath: Classical Version',
      'California Attorney Generals Office, Please Tell The Truth In Federal Court And Make Every Possible Attempt To Protect Residents Of California From Dangerous Drugs Regardless Of Whether They Are Legal Or Illegal.',
      'Please Share This Link On Facebook.'
    ];

    if (typeof navigator !== 'undefined' && /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|mobile|CriOS/i.test(navigator.userAgent)) {
      this.cell = true;
    }
  }

  ngOnInit() {
    this.storePath('', this.router.config);

    for (let str of this.routes) {
      this.displayRoutes.push(str.replace(/\//g, '').replace(/_/g, ' ').replace(/-/g, ' '));
    }

    this.updateRouteState(this.router.url);

    this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.closeAllMenus();
      }
      if (event instanceof NavigationEnd) {
        this.updateRouteState(event.urlAfterRedirects);
      }
      if (event instanceof NavigationStart || event instanceof NavigationEnd || event instanceof NavigationError) {
        const index = Math.floor(Math.random() * this.subtitleArray.length);
        this.subtitle = this.subtitleArray[index];
        this.cdr.markForCheck();
      }
    });

    this.displayRoutes = this.displayRoutes.map((sentence) => this.capitalization(sentence));
  }

  private updateRouteState(url: string) {
    const cleanPath = (url || '/').split('#')[0].split('?')[0] || '/';
    const shareTarget = cleanPath === '/' ? `${SITE_URL}/` : `${SITE_URL}${cleanPath}`;
    this.facebookShareUrl =
      'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(shareTarget);

    for (const [key, paths] of Object.entries(MENU_ROUTE_GROUPS)) {
      if (
        paths.some((p) =>
          p === '/'
            ? cleanPath === '/'
            : cleanPath === p || cleanPath.startsWith(p + '/')
        )
      ) {
        this.activeMenuKey = key;
        return;
      }
    }
    this.activeMenuKey = null;
  }

  onDocumentClick(event: MouseEvent) {
    if (!this.elRef.nativeElement.contains(event.target)) {
      this.closeAllMenus();
    }
  }

  onGlobalKeydown(event: KeyboardEvent) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.openSearch();
      return;
    }
    if (event.key === 'Escape') {
      this.closeAllMenus();
      this.closeSearch();
    }
  }

  openSearch() {
    this.closeAllMenus();
    this.searchOpen = true;
    this.cdr.markForCheck();
  }

  closeSearch() {
    if (!this.searchOpen) {
      return;
    }
    this.searchOpen = false;
    this.cdr.markForCheck();
  }

  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
    if (!this.mobileMenuOpen) {
      this.openMenuKey = null;
    }
    this.cdr.markForCheck();
  }

  toggleMenu(key: string, event?: Event) {
    if (event) {
      event.stopPropagation();
    }
    this.openMenuKey = this.openMenuKey === key ? null : key;
    this.cdr.markForCheck();
  }

  closeAllMenus() {
    this.mobileMenuOpen = false;
    this.openMenuKey = null;
    this.cdr.markForCheck();
  }

  capitalization(sentence: string) {
    const words = sentence.split(' ').filter(Boolean);
    return words.map((word) => word[0].toUpperCase() + word.substring(1)).join(' ');
  }

  storePath(parent: string, config: Route[]) {
    for (let i = 0; i < config.length; i++) {
      const route = config[i];
      if (route.path && !route.path.includes('**') && !route.path.includes(':')) {
        this.routes.add(parent + '/' + route.path);
        if (route.children) {
          const currentPath = route.path ? parent + '/' + route.path : parent;
          this.storePath(currentPath, route.children);
        }
      }
    }
  }

}
