import { Component, OnInit } from '@angular/core';
import { FaersServiceService } from '../faers-service.service';

@Component({
  selector: 'london-gadd',
  templateUrl: './london-gadd.component.html',
  styleUrls: ['./london-gadd.component.sass']
})
export class LondonGaddComponent implements OnInit {

  constructor(public faersService: FaersServiceService) { }

  count: number = 0;

  ngOnInit(): void {
    // Access the prozacSuicideCount value directly if needed
    this.faersService.loadProzacSuicideCount().subscribe(count => {
      this.count = count;
    });
  }

}
