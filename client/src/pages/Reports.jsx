import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { getMonthlyStats } from '../services/api';
import { indianRupee } from '../utils/formatters';

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  useEffect(() => {
    fetchStats();
  }, [selectedMonth]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [year, month] = selectedMonth.split('-');
      const response = await getMonthlyStats({ year, month });
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!stats) return;

    const data = {
      Month: selectedMonth,
      'Total Income': indianRupee(stats.totalIncome),
      'Total Expense': indianRupee(stats.totalExpense),
      'Monthly Savings': indianRupee(stats.monthlySavings),
      'Highest Expense Category': stats.highestExpenseCategory,
      'Weekly Breakdown': stats.weeks.map((w, i) => ({
        Week: `Week ${w.week}`,
        Income: indianRupee(w.income),
        Expense: indianRupee(w.expense)
      })),
      'Category Wise Spending': Object.entries(stats.categorySpending).map(([cat, amt]) => ({
        Category: cat,
        Amount: indianRupee(amt)
      }))
    };

    const content = `
BUDGET REPORT - ${selectedMonth}
================================

SUMMARY:
--------
Total Income: ${data['Total Income']}
Total Expense: ${data['Total Expense']}
Monthly Savings: ${data['Monthly Savings']}
Highest Expense Category: ${data['Highest Expense Category']}

WEEKLY BREAKDOWN:
-----------------
${data['Weekly Breakdown'].map(w => `${w.Week}: Income ${w.Income}, Expense ${w.Expense}`).join('\n')}

CATEGORY WISE SPENDING:
-----------------------
${data['Category Wise Spending'].map(c => `${c.Category}: ${c.Amount}`).join('\n')}
    `;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `budget-report-${selectedMonth}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e', '#10b981', '#14b8a6'];

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  if (!stats) {
    return <div className="text-center py-12 text-gray-500">No data available</div>;
  }

  const categoryData = Object.entries(stats.categorySpending).map(([name, value]) => ({
    name,
    value
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-3xl font-bold text-gray-800">Reports</h1>
        <div className="flex gap-3">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F97316]"
          />
          <button
            onClick={handleDownload}
            className="bg-[#F97316] text-white px-6 py-2 rounded-lg hover:bg-[#ea6825] transition-colors font-semibold"
          >
            Download Report
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
          <h3 className="text-gray-600 text-sm font-medium mb-2">Total Income</h3>
          <p className="text-2xl font-bold text-green-600">{indianRupee(stats.totalIncome)}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
          <h3 className="text-gray-600 text-sm font-medium mb-2">Total Expense</h3>
          <p className="text-2xl font-bold text-red-600">{indianRupee(stats.totalExpense)}</p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
          <h3 className="text-gray-600 text-sm font-medium mb-2">Monthly Savings</h3>
          <p className={`text-2xl font-bold ${stats.monthlySavings >= 0 ? 'text-blue-600' : 'text-red-600'}`}>
            {indianRupee(stats.monthlySavings)}
          </p>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-orange-500">
          <h3 className="text-gray-600 text-sm font-medium mb-2">Highest Expense Category</h3>
          <p className="text-2xl font-bold text-orange-600 capitalize">{stats.highestExpenseCategory}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Income vs Expense */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Monthly Income vs Expense (Week Wise)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.weeks.map(w => ({ ...w, weekLabel: `Week ${w.week}` }))}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="weekLabel" />
              <YAxis />
              <Tooltip formatter={(value) => indianRupee(value)} />
              <Legend />
              <Bar dataKey="income" fill="#10b981" name="Income" />
              <Bar dataKey="expense" fill="#ef4444" name="Expense" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Category Wise Spending */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Category Wise Spending</h2>
          {categoryData.length === 0 ? (
            <div className="flex items-center justify-center h-[300px] text-gray-500">
              No expense data available
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => indianRupee(value)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Category Breakdown Table */}
      {categoryData.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Category Breakdown</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Percentage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {categoryData
                  .sort((a, b) => b.value - a.value)
                  .map((item) => {
                    const percentage = ((item.value / stats.totalExpense) * 100).toFixed(1);
                    return (
                      <tr key={item.name} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900 capitalize">{item.name}</td>
                        <td className="px-6 py-4 text-sm text-red-600 font-semibold">{indianRupee(item.value)}</td>
                        <td className="px-6 py-4 text-sm text-gray-500">{percentage}%</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
