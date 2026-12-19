import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PdfReaderComponent } from '../shared/pdf-reader.component';

@Component({
  selector: 'app-katinka-blackford-newman',
  imports: [PdfReaderComponent, RouterLink],
  templateUrl: './katinka-blackford-newman.component.html',
  styleUrls: ['./katinka-blackford-newman.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KatinkaBlackfordNewmanComponent {}
