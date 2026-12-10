import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FaersServiceService } from '../faers-service.service';

@Component({
  selector: 'london-gadd',
  imports: [RouterModule],
  templateUrl: './london-gadd.component.html',
  styleUrls: ['./london-gadd.component.sass']
})
export class LondonGaddComponent implements OnInit {

  constructor(public faersService: FaersServiceService, private cdr: ChangeDetectorRef) { }

  count: number = 0;

  ngOnInit(): void {
    this.faersService.loadProzacSuicideCount().subscribe(count => {
      this.count = count;
      this.cdr.markForCheck();
    });
  }

}
