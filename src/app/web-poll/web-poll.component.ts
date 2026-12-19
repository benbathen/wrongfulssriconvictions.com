import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-web-poll',
  templateUrl: './web-poll.component.html',
  styleUrls: ['./web-poll.component.sass']
})
export class WebPollComponent implements OnInit {

  constructor() { }

  ngOnInit(): void {
  }

}
