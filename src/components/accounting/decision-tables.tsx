import styles from "./decision-tables.module.css";

function DataTable({ title, columns, rows, numbers = false }: {
  title: string; columns: string[]; rows: string[][]; numbers?: boolean;
}) {
  return (
    <table className={styles.table} data-numeric={numbers}>
      <caption>{title}</caption>
      <thead><tr>{columns.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
      <tbody>
        {rows.map(([label, ...values]) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            {values.map((value, i) => (
              <td key={columns[i + 1]} data-negative={value.startsWith("−")}>
                <span aria-hidden="true">{columns[i + 1]}</span>{value}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function MonthlyReport() {
  return (
    <div className={styles.report}>
      <div className={styles.lead}>
        <strong>Fictional company and figures</strong>
        <h3>AED 65,000 in operating profit. Yet the business runs out of cash in week three.</h3>
      </div>
      <DataTable title="Monthly results (AED)" numbers columns={["Item", "Amount"]} rows={[
        ["Revenue", "620,000"], ["Project costs", "434,000"], ["Project margin", "186,000 (30%)"],
        ["Overheads", "121,000"], ["Operating profit", "65,000"],
      ]} />
      <DataTable title="Project margins (AED)" numbers columns={["Project", "Price", "Cost", "Margin", "Planned margin"]} rows={[
        ["Exhibition stand", "240,000", "156,000", "84,000 (35%)", "35%"],
        ["Corporate event", "200,000", "168,000", "32,000 (16%)", "25%"],
        ["Office fit-out", "180,000", "110,000", "70,000 (39%)", "40%"],
      ]} />
      <DataTable title="Four-week cash forecast (AED) · Opening cash 210,000" numbers columns={["Week", "Money in", "Money out", "Closing cash"]} rows={[
        ["1", "60,000", "95,000", "175,000"], ["2", "40,000", "140,000", "75,000"],
        ["3", "30,000", "125,000", "−20,000"], ["4", "180,000", "70,000", "90,000"],
      ]} />
      <h3>What needs a decision</h3>
      <ul>
        <li>Cash falls below zero in week 3. Bringing forward AED 50,000 of the client payment due in week 4 would keep it at AED 30,000. Week 4 would still close at AED 90,000.</li>
        <li>The corporate event earned 16% instead of 25% because of AED 18,000 in late costs. Agree a price for late changes before the work starts.</li>
      </ul>
    </div>
  );
}

export function FinanceComparison() {
  return <DataTable title="Finance support by role" columns={["Role", "Accountant", "Part-time CFO", "Full-time CFO"]} rows={[
    ["Main job", "Records what happened and prepares returns", "Plans cash, margins and decisions", "Runs finance every day"],
    ["Best when", "You need accurate books", "The books are done but decisions are guesswork", "You need a senior finance person on site daily"],
    ["Cost", "From AED 750 a month before tax with LedgerByte", "From AED 5,250 a month before tax with LedgerByte", "A full-time salary, visa and benefits"],
  ]} />;
}

export function InvoicingDates() {
  return <DataTable title="UAE e-invoicing dates for businesses in scope" columns={["Your revenue", "Appoint an accredited provider by", "Start using the system from"]} rows={[
    ["AED 50 million or more", "30 October 2026 (passed)", "1 January 2027"],
    ["Below AED 50 million", "31 March 2027", "1 July 2027"],
  ]} />;
}
