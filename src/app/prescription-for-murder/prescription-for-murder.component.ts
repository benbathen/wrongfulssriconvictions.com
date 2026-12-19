import { ChangeDetectionStrategy, Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';

interface DocumentaryLink {
  readonly title: string;
  readonly category: string;
  readonly description: string;
  readonly route: string;
}

@Component({
  imports: [RouterLink, MatIconModule],
  selector: 'app-prescription-for-murder',
  templateUrl: './prescription-for-murder.component.html',
  styleUrls: ['./prescription-for-murder.component.sass'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PrescriptionForMurderComponent {
  readonly relatedArchives: readonly DocumentaryLink[] = [
    {
      title: 'Medicating Normal',
      category: 'Documentary',
      description: 'Feature film examining prescribed psychiatric medications, adverse effects, and patient recovery.',
      route: '/medicating-normal'
    },
    {
      title: 'Documentary Interview',
      category: 'Recorded Testimony',
      description: 'In-depth conversation examining SSRI-induced behavioral reactions and legal accountability.',
      route: '/interview'
    },
    {
      title: 'FDA Hearing Videos',
      category: 'Regulatory Archive',
      description: 'Recorded FDA advisory committee hearings and public testimony on antidepressant risks.',
      route: '/fda-hearing-videos'
    }
  ];
}
