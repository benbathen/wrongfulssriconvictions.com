import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-us-vs-forest',
  templateUrl: './us-vs-forest.component.html',
  styleUrls: ['./us-vs-forest.component.sass']
})
export class UsVsForestComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
  }

}
