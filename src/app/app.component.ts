import { Component } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { NavigationPanelComponent } from './navigation-panel/navigation-panel.component';

declare let gtag: Function;

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavigationPanelComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.sass']
})
export class AppComponent {
  constructor(public router: Router) {
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd && typeof gtag === 'function') {
        gtag('config', 'G-8YE7QMZHQD', {
          page_path: event.urlAfterRedirects
        });
      }
    });
  }
}