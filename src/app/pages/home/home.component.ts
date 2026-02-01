import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Svg } from "./svg/svg";

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, Svg],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {}
