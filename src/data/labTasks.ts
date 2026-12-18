export interface LabTask {
  file: string;
  filter: string;
  route: string;
}

// Demo edition: only the labs of the demo days.
export const LAB_TASKS: Record<string, LabTask> = {
  "challenge-resilient-locators": {
    "file": "01-resilient-locators.spec.ts",
    "filter": "01-resilient-locators",
    "route": "/shop"
  },
  "challenge-table-shadow-iframe": {
    "file": "02-table-shadow-iframe.spec.ts",
    "filter": "02-table-shadow-iframe",
    "route": "/invoices"
  },
  "challenge-a11y-axe": {
    "file": "08-a11y-axe.spec.ts",
    "filter": "08-a11y-axe",
    "route": "/checkout"
  },
  "challenge-async-retry": {
    "file": "09-async-retry.spec.ts",
    "filter": "09-async-retry",
    "route": "/api/payments/health"
  }
};
