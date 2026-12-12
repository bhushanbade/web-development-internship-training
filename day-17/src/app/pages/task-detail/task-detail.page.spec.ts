import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { TaskDetailPageComponent } from './task-detail.page';

describe('TaskDetailPageComponent routing', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes)]
    }).compileComponents();
  });

  it('renders task details for valid route param /tasks/1', async () => {
    const harness = await RouterTestingHarness.create();
    const component = await harness.navigateByUrl('/tasks/1', TaskDetailPageComponent);

    expect(component).toBeTruthy();
    expect(harness.routeNativeElement?.textContent).toContain('Task #1');
    expect(harness.routeNativeElement?.textContent).toContain('Configure Angular Router');
  });

  it('renders accessible not-found fallback for missing /tasks/999', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/tasks/999', TaskDetailPageComponent);

    const text = harness.routeNativeElement?.textContent ?? '';
    expect(text).toContain('Task Not Found');
    expect(text).toContain('999');
  });
});
