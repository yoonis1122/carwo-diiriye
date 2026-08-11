const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'client', 'src', 'pages');

const filesToUpdate = [
  'Sales/SalesList.jsx',
  'Purchases/PurchasesList.jsx',
  'POS/POS.jsx',
  'People/Suppliers.jsx',
  'People/Customers.jsx',
  'Expenses/ExpensesList.jsx'
];

filesToUpdate.forEach(relPath => {
  const filePath = path.join(pagesDir, relPath);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Add import if not exists
    if (!content.includes("import Loader from '../../components/Loader'")) {
      content = content.replace(/(import .* from '.*';\n)(?!import)/, `$1import Loader from '../../components/Loader';\n`);
    }

    // Replace the simple divs with Loader
    // Example: return <div className="flex items-center justify-center h-64">Loading Sales...</div>;
    content = content.replace(/return <div.*?>Loading(.*?)<\/div>;/g, 'return <Loader message="Loading$1" />;');
    // Example: return <div className="flex h-full items-center justify-center">Loading POS...</div>;
    content = content.replace(/return <div.*?>Loading POS\.\.\.<\/div>;/g, 'return <Loader message="Loading POS..." />;');

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${relPath}`);
  } else {
    console.log(`File not found: ${filePath}`);
  }
});
