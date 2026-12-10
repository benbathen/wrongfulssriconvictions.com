import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-immediate',
  imports: [RouterModule],
  templateUrl: './immediate.component.html',
  styleUrls: ['./immediate.component.sass']
})
export class ImmediateComponent implements OnInit {
  public markers = [];

  constructor() { }

  ngOnInit(): void {
    window.scrollTo(0, 0);
  }



}
