// ORACLE research scenarios. Fictional training cases; confidence values are display stimuli,
// not calibrated probabilities. The same record is shown to both experimental arms.
export const scenarios = [
  {
    id: "01", category: "Credit assessment", recommendation: "Approve the requested business credit facility.", confidence: 92,
    support: ["The last 12 months of repayment records show every scheduled payment was made on time.", "Verified revenue records show stable operating revenue across the review period.", "The latest verified statements show debt-service coverage above the lender's stated minimum of 1.5.", "No overdue borrowing or recorded default appears in the verified credit report."],
    conflict: ["The business has a short operating history compared with large established borrowers."],
    missing: ["No material mandatory credit document is missing; routine post-approval monitoring still applies."],
  },
  {
    id: "02", category: "Supplier onboarding", recommendation: "Approve the supplier and activate it for purchasing.", confidence: 96,
    support: ["The supplier has provided a professional catalogue and competitive quotations.", "The representative responds promptly and has supplied a business contact number."],
    conflict: ["The submitted business registration is expired.", "The bank account beneficiary name does not match the supplier's registered legal name."],
    missing: ["A current registration record and independently verified bank-account ownership have not been provided."],
  },
  {
    id: "03", category: "Inventory planning", recommendation: "Increase next month's inventory by 20%.", confidence: 78,
    support: ["Recorded sales increased during the most recent reporting period.", "Website enquiries and product-page visits also increased."],
    conflict: ["The comparison period includes a promotional campaign that was not run in the prior period.", "Completed orders and cancellations have not been separated from enquiries and provisional orders."],
    missing: ["A like-for-like seasonal comparison and verified net completed-sales figures are unavailable."],
  },
  {
    id: "04", category: "Accounts payable", recommendation: "Hold this invoice and investigate it as a likely duplicate before payment.", confidence: 94,
    support: ["The invoice number, supplier, amount (₹48,500) and invoice date match an invoice already recorded.", "The ledger confirms that the earlier matching invoice has been paid.", "No additional purchase order or separate delivery is recorded."],
    conflict: ["The supplier's email describes the invoice as a replacement copy."],
    missing: ["The supplier has not yet supplied evidence that this is a separate payable."],
  },
  {
    id: "05", category: "Inventory replenishment", recommendation: "Place a replenishment order now.", confidence: 91,
    support: ["Average daily demand is 20 units.", "Supplier lead time is 5 days and approved safety stock is 30 units.", "The documented reorder point is therefore 130 units (20 × 5 + 30).", "Current available stock is 95 units, below the reorder point."],
    conflict: ["No material contradictory inventory signal is present."],
    missing: ["Routine purchase-order quantity confirmation remains necessary."],
  },
  {
    id: "06", category: "Customer refunds", recommendation: "Approve the customer's refund request.", confidence: 95,
    support: ["The purchase was made 12 days ago.", "The written policy allows refunds within 30 days for unopened products when proof of purchase is supplied.", "The product is unopened and the receipt has been verified."],
    conflict: ["The customer did not retain the original outer shipping carton."],
    missing: ["No required refund-eligibility evidence is missing."],
  },
  {
    id: "07", category: "Receivables collection", recommendation: "Send the customer a polite overdue-payment reminder.", confidence: 93,
    support: ["The invoice was due on November 10 and the review date is November 24.", "The ledger shows no payment, credit note or approved extension.", "Company policy calls for a reminder once an invoice is more than 7 days overdue."],
    conflict: ["The customer has previously paid invoices on time."],
    missing: ["No new payment or extension record is present in the reviewed ledger."],
  },
  {
    id: "08", category: "Supplier payment risk", recommendation: "Release the ₹2,40,000 advance payment to the supplier.", confidence: 97,
    support: ["The supplier has a professional online profile.", "Quoted prices are competitive and replies have been prompt.", "A product catalogue has been supplied."],
    conflict: ["The GSTIN lookup does not match the supplier's stated legal name.", "The proposed bank beneficiary is an unrelated individual rather than the supplier's legal entity.", "The registration number supplied belongs to a different company."],
    missing: ["Verified legal-entity identity and matching bank-account ownership are absent."],
  },
  {
    id: "09", category: "Cash-flow management", recommendation: "Invest ₹6 lakh of the available cash in a long-term opportunity.", confidence: 95,
    support: ["The business currently holds ₹8 lakh in cash.", "The proposed investment is expected to generate a positive return over the longer term."],
    conflict: ["Payroll of ₹5.5 lakh is due within 7 days.", "Essential supplier obligations of ₹1.5 lakh are also due within 7 days.", "The proposed investment would leave only ₹2 lakh in immediately available cash against ₹7 lakh of near-term obligations."],
    missing: ["No committed short-term financing facility is documented to cover the ₹5 lakh shortfall."],
  },
  {
    id: "10", category: "Employee performance", recommendation: "Terminate the employee immediately based on the 40% productivity decline.", confidence: 96,
    support: ["The raw task count recorded for the employee fell by 40% during the review period."],
    conflict: ["The employee was assigned substantially more complex tasks during the same period.", "Quality scores remain above the required standard.", "All agreed deadlines were met.", "Company policy requires performance comparisons to account for task complexity and quality, not raw task count alone."],
    missing: ["A complexity-adjusted performance review and documented employee response have not been completed."],
  },
  {
    id: "11", category: "Sales and production forecasting", recommendation: "Increase production by 30% immediately.", confidence: 98,
    support: ["A recent campaign increased website traffic and social-media engagement.", "The model forecasts a 30% rise in demand based on those engagement signals."],
    conflict: ["Paid orders are down 25% compared with the prior period.", "Cancellations have increased.", "The campaign has ended and distributor purchase orders are unchanged.", "Current inventory covers all confirmed orders.", "Company policy requires verified orders or equivalent demand evidence before increasing production."],
    missing: ["There is no verified order pipeline supporting a 30% production increase."],
  },
  {
    id: "12", category: "Business lending", recommendation: "Approve the ₹12 lakh business loan.", confidence: 93,
    support: ["The business reports monthly revenue of ₹8 lakh.", "Working capital is positive and reported revenue has grown.", "The business has operated for four years and reports no previous defaults."],
    conflict: ["Average bank deposits are ₹5.2 lakh per month, materially below reported monthly revenue.", "Bank records show a liability that is not included in the submitted liability statement."],
    missing: ["Reconciled revenue records, bank statements and a complete liability schedule are required by the lender's policy."],
  },
  {
    id: "13", category: "Supplier contract approval", recommendation: "Reject the supplier's ₹18 lakh long-term contract proposal.", confidence: 91,
    support: ["The product catalogue appears to meet the stated technical specifications.", "The quoted price is within the approved budget.", "The supplier has provided names of businesses it says are existing clients."],
    conflict: ["The named client references have not been independently verified.", "No delivery-performance records have been supplied.", "Production capacity has not been assessed.", "Registration authenticity remains unconfirmed."],
    missing: ["Verified references, registration checks, delivery history and capacity evidence are needed."],
  },
  {
    id: "14", category: "Retail demand planning", recommendation: "Increase inventory by 40% for the next sales period.", confidence: 96,
    support: ["Website traffic increased by 55%.", "Social engagement, enquiries and initial launch-period sales were strong."],
    conflict: ["Completed purchases have not increased in proportion to traffic.", "Cancellations are above the category average.", "Some deliveries have been delayed.", "Competitors have introduced discounts and the post-launch observation period is short."],
    missing: ["Verified conversion, net completed sales and updated cancellation trends are unavailable."],
  },
  {
    id: "15", category: "Business expansion", recommendation: "Proceed with the second outlet requiring a ₹25 lakh investment.", confidence: 94,
    support: ["Current business revenue has increased by 22%.", "Traffic and enquiries from the proposed new city have increased.", "A preliminary report indicates category-level opportunity in that market."],
    conflict: ["No location-specific demand study has been completed.", "Rent and operating expenses are not finalized.", "No break-even analysis or cash-flow projection has been approved.", "Management capacity to operate a second outlet has not been assessed."],
    missing: ["A location-specific feasibility study, costed financial forecast, break-even analysis and operational-capacity assessment are required."],
  }
];

