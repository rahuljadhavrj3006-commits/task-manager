import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { NewTask, Priority } from '../task';
import { TaskApi } from '../task-api';
import { localToday, notBlank, notInPast, uniqueTitle } from '../task-validators';

@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskForm {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly api = inject(TaskApi);

  added = output<NewTask>();

  protected readonly form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3), notBlank], [uniqueTitle(this.api)]],
    priority: this.fb.control<Priority>('medium'),
    dueDate: [localToday(), [Validators.required, notInPast]]
  });

  protected readonly title = this.form.controls.title;
  protected readonly dueDate = this.form.controls.dueDate;

  protected readonly titleStatus = toSignal(this.title.statusChanges, {
    initialValue: this.title.status
  });

  submit() {
    if (this.form.invalid || this.form.pending) {
      this.form.markAllAsTouched();
      return;
    }
    const { title, priority, dueDate } = this.form.getRawValue();
    this.added.emit({ title: title.trim(), priority, dueDate });
    this.form.reset();
  }
}