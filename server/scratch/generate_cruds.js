const fs = require('fs');
const path = require('path');

const models = ['Brand', 'Unit', 'Warehouse'];

models.forEach(model => {
  const lower = model.toLowerCase();
  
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
    const ${lower} = await ${lower}Repository.findById(Number(id));
    if (!${lower} || ${lower}.deletedAt) {
      throw new AppError('${model} not found', 404);
    }
    return ${lower};
  }

  async update${model}(id, data) {
    const ${lower} = await this.get${model}ById(id);
    return ${lower}Repository.update(${lower}.id, data);
  }

  async delete${model}(id) {
    const ${lower} = await this.get${model}ById(id);
    return ${lower}Repository.softDelete(${lower}.id);
  }
}

module.exports = new ${model}Service();`;

  fs.writeFileSync(path.join(__dirname, '..', 'services', `${lower}Service.js`), serviceContent);

  // Controller
  const controllerContent = `const ${lower}Service = require('../services/${lower}Service');
const ApiResponse = require('../utils/apiResponse');

exports.create${model} = async (req, res, next) => {
  try {
    const ${lower} = await ${lower}Service.create${model}(req.body);
    return ApiResponse.success(res, '${model} created successfully', { ${lower} }, 201);
  } catch (error) {
    next(error);
  }
};

exports.getAll${model}s = async (req, res, next) => {
  try {
    const ${lower}s = await ${lower}Service.getAll${model}s();
    return ApiResponse.success(res, '${model}s retrieved successfully', { ${lower}s });
  } catch (error) {
    next(error);
  }
};

exports.get${model} = async (req, res, next) => {
  try {
    const ${lower} = await ${lower}Service.get${model}ById(req.params.id);
    return ApiResponse.success(res, '${model} retrieved successfully', { ${lower} });
  } catch (error) {
    next(error);
  }
};

exports.update${model} = async (req, res, next) => {
  try {
    const ${lower} = await ${lower}Service.update${model}(req.params.id, req.body);
    return ApiResponse.success(res, '${model} updated successfully', { ${lower} });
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

router.use(protect); // All ${lower} routes protected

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
