const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, 'client', 'src', 'pages');

const filesToUpdate = [
  'Sales/SalesList.jsx',
  'Purchases/PurchasesList.jsx',
  'People/Suppliers.jsx',
  'People/Customers.jsx',
  'Expenses/ExpensesList.jsx'
];

filesToUpdate.forEach(relPath => {
  const filePath = path.join(pagesDir, relPath);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // 1. Remove the top-level if(isLoading) block
    content = content.replace(/if\s*\(isLoading\)\s*\{\s*return\s*<Loader[^>]*\/>;\s*\}/g, '');
    
    // 2. Find the array variable name (e.g., sales, purchases, suppliers)
    const arrayMatch = content.match(/{(sales|purchases|suppliers|customers|expenses)\?\.length === 0 \? \(/);
    
    if (arrayMatch) {
      const arrayName = arrayMatch[1];
      
      // 3. Inject the isLoading ternary before the empty check
      const replacement = `{isLoading ? (
                <tr>
                  <td colSpan="100%" className="px-6 py-12">
                    <Loader message="Loading..." />
                  </td>
                </tr>
              ) : ${arrayName}?.length === 0 ? (`
      
      content = content.replace(arrayMatch[0], replacement);
      
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Updated ${relPath}`);
    } else {
      console.log(`Could not find array check in ${relPath}`);
    }
  } else {
    console.log(`File not found: ${filePath}`);
  }
});
