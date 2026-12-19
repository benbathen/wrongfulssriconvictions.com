import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-law',
  templateUrl: './law.component.html',
  styleUrls: ['./law.component.sass']
})
export class LawComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
  }

}
