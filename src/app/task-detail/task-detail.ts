import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PriorityLabelPipe } from '../priority-label-pipe';
import { Task } from '../task';

@Component({
  selector: 'app-task-detail',
  imports: [DatePipe, TitleCasePipe, RouterLink, PriorityLabelPipe],
  templateUrl: './task-detail.html',
  styleUrl: './task-detail.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskDetail {
  task = input.required<Task>();
}