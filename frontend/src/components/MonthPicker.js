function MonthPicker({ value, onChange }) {
  const [year, month] = value.split('-');
  const months = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let y = currentYear - 3; y <= currentYear + 1; y++) years.push(String(y));

  const handleMonthChange = (e) => {
    onChange(`${year}-${e.target.value}`);
  };
  const handleYearChange = (e) => {
    onChange(`${e.target.value}-${month}`);
  };

  return (
    <div style={{ display: 'flex', gap: 6 }}>
      <select value={month} onChange={handleMonthChange}>
        {months.map((m, i) => (
          <option key={m} value={m}>{monthNames[i]}</option>
        ))}
      </select>
      <select value={year} onChange={handleYearChange}>
        {years.map((y) => (
          <option key={y} value={y}>{y}</option>
        ))}
      </select>
    </div>
  );
}

export default MonthPicker;