import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { form, FormField, FormRoot, minLength, required } from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';
import { Priority, Task } from '../task';
import { TaskStore } from '../task-store';
import { HasUnsavedChanges } from '../unsaved-changes-guard';

interface EditModel {
  title: string;
  priority: Priority;
  dueDate: string;
  done: boolean;
}

@Component({
  selector: 'app-task-edit',
  imports: [FormField, FormRoot, RouterLink],
  templateUrl: './task-edit.html',
  styleUrl: './task-edit.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskEdit implements HasUnsavedChanges {
  private readonly store = inject(TaskStore);
  private readonly router = inject(Router);
  private readonly task = inject(ActivatedRoute).snapshot.data['task'] as Task;
  private readonly saved = signal(false);

  protected readonly taskId = this.task.id;

  protected readonly model = signal<EditModel>({
    title: this.task.title,
    priority: this.task.priority,
    dueDate: this.task.dueDate,
    done: this.task.done
  });

  protected readonly editForm = form(
    this.model,
    schema => {
      required(schema.title, { message: 'Title is required.' });
      minLength(schema.title, 3, { message: 'Use at least 3 characters.' });
      required(schema.dueDate, { message: 'Pick a due date.' });
    },
    {
      submission: {
        action: async field => {
          try {
            await firstValueFrom(this.store.update(this.taskId, field().value()));
            this.saved.set(true);
            await this.router.navigate(['/tasks', this.taskId]);
            return undefined;
          } catch (err) {
            return { kind: 'serverError', message: (err as Error).message };
          }
        }
      }
    }
  );

  hasUnsavedChanges(): boolean {
    return this.editForm().dirty() && !this.saved();
  }
}