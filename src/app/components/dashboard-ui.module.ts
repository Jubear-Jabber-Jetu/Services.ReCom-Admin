import { NgModule } from '@angular/core';
import { LeadDetailsComponent } from './lead-details/lead-details.component';
import { DateRangePickerComponent } from './date-range-picker/date-range-picker.component';

@NgModule({
  imports: [LeadDetailsComponent, DateRangePickerComponent],
  exports: [LeadDetailsComponent, DateRangePickerComponent],
})
export class DashboardUiModule {}
