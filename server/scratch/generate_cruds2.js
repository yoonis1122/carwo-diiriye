const fs = require('fs');
const path = require('path');

const models = [
  { name: 'Customer', lower: 'customer' },
  { name: 'Supplier', lower: 'supplier' },
  { name: 'ExpenseCategory', lower: 'expenseCategory' }
];

models.forEach(({ name: model, lower }) => {
  // Repository
  const repoContent = `const prisma = require('../config/prisma');

class ${model}Repository {
  async create(data) {
    return prisma.${lower}.create({ data });
  }

  async findAll() {
    return prisma.${lower}.findMany({ where: { deletedAt: null } });
  }

  async findById(id) {
    return prisma.${lower}.findUnique({ where: { id } });
  }

  async update(id, data) {
    return prisma.${lower}.update({ where: { id }, data });
  }

  async softDelete(id) {
    return prisma.${lower}.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}

module.exports = new ${model}Repository();`;

  fs.writeFileSync(path.join(__dirname, '..', 'repositories', `${lower}Repository.js`), repoContent);

  // Service
  const serviceContent = `const ${lower}Repository = require('../repositories/${lower}Repository');
const AppError = require('../utils/appError');

class ${model}Service {
  async create${model}(data) {
    return ${lower}Repository.create(data);
  }

  async getAll${model}s() {
    return ${lower}Repository.findAll();
  }

  async get${model}ById(id) {
    // For string IDs (UUIDs) or Ints. We handle both: if it's Int, Number(id) is needed. 
    // Customer/Supplier use UUID (string). ExpenseCategory uses Int.
    // Let's just pass id directly if it's UUID, or convert if it's Int.
    const isInt = '${model}' === 'ExpenseCategory';
    const parsedId = isInt ? Number(id) : id;
    const item = await ${lower}Repository.findById(parsedId);
    if (!item || item.deletedAt) {
      throw new AppError('${model} not found', 404);
    }
    return item;
  }

  async update${model}(id, data) {
    const item = await this.get${model}ById(id);
    return ${lower}Repository.update(item.id, data);
  }

  async delete${model}(id) {
    const item = await this.get${model}ById(id);
    return ${lower}Repository.softDelete(item.id);
  }
}

module.exports = new ${model}Service();`;

  fs.writeFileSync(path.join(__dirname, '..', 'services', `${lower}Service.js`), serviceContent);

  // Controller
  const controllerContent = `const ${lower}Service = require('../services/${lower}Service');
const ApiResponse = require('../utils/apiResponse');

exports.create${model} = async (req, res, next) => {
  try {
    const item = await ${lower}Service.create${model}(req.body);
    return ApiResponse.success(res, '${model} created successfully', { data: item }, 201);
  } catch (error) {
    next(error);
  }
};

exports.getAll${model}s = async (req, res, next) => {
  try {
    const items = await ${lower}Service.getAll${model}s();
    return ApiResponse.success(res, '${model}s retrieved successfully', { data: items });
  } catch (error) {
    next(error);
  }
};

exports.get${model} = async (req, res, next) => {
  try {
    const item = await ${lower}Service.get${model}ById(req.params.id);
    return ApiResponse.success(res, '${model} retrieved successfully', { data: item });
  } catch (error) {
    next(error);
  }
};

exports.update${model} = async (req, res, next) => {
  try {
    const item = await ${lower}Service.update${model}(req.params.id, req.body);
    return ApiResponse.success(res, '${model} updated successfully', { data: item });
  } catch (error) {
    next(error);
  }
};

exports.delete${model} = async (req, res, next) => {
  try {
    await ${lower}Service.delete${model}(req.params.id);
    return ApiResponse.success(res, '${model} deleted successfully');
  } catch (error) {
    next(error);
  }
};`;

  fs.writeFileSync(path.join(__dirname, '..', 'controllers', `${lower}Controller.js`), controllerContent);

  // Routes
  const routesContent = `const express = require('express');
const ${lower}Controller = require('../controllers/${lower}Controller');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.route('/')
  .post(${lower}Controller.create${model})
  .get(${lower}Controller.getAll${model}s);

router.route('/:id')
  .get(${lower}Controller.get${model})
  .put(${lower}Controller.update${model})
  .delete(${lower}Controller.delete${model});

module.exports = router;`;

  fs.writeFileSync(path.join(__dirname, '..', 'routes', `${lower}Routes.js`), routesContent);
  
  console.log("Generated CRUD for " + model);
});
