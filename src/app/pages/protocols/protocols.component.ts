import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Protocol {
  eventName: string;
  date: string;
  content: string;
}

@Component({
  selector: 'app-protocols',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './protocols.component.html',
  styleUrls: ['./protocols.component.scss']
})
export class ProtocolsComponent implements OnInit {
  protocols: Protocol[] = [];
  expandedIndex: number | null = null;

  ngOnInit() {
    this.protocols = [
      {
        eventName: 'Meeting for First Steps',
        date: '2026-01-31',
        content: 
`• Talked about existing Projects (Educational Lab)
• Current Progress of Hackerspace in Villach
• Possible Names
• Necessary Infrastructure with focus on Room and Location
• Talked about possible and avoidable concurrences with Makerspace
• Plan to Talk to Boss of Makerspace about possible Room solutions
• Talked about a possible "Lauti" Instance for Calendar Events and Communication
• Possibilites for alternatives of Discord but decided to stay on discord for now
• Talked about the possibility to just use a desk as a first step and expand naturally
• Ate some snacks provided by Geri and Martin
• Planned another Meeting for 24.2.2026 18:00
`
      },
    ];
  }

  toggleAccordion(index: number) {
    this.expandedIndex = this.expandedIndex === index ? null : index;
  }

  isExpanded(index: number): boolean {
    return this.expandedIndex === index;
  }
}
