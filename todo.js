const fs = require('node:fs');
const path = require('node:path');

const dataPath = path.join(__dirname, 'todos.json');

function isValidDueDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function readTodos() {
  let contents;

  try {
    contents = fs.readFileSync(dataPath, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') {
      return { todos: [], lastId: 0 };
    }

    throw new Error(`Không đọc được dữ liệu: ${error.message}`);
  }

  let todos;
  let lastId;
  let hasStoredLastId = false;
  try {
    const data = JSON.parse(contents);
    if (Array.isArray(data)) {
      todos = data;
    } else if (
      data !== null &&
      typeof data === 'object' &&
      Array.isArray(data.todos) &&
      Number.isSafeInteger(data.lastId) &&
      data.lastId >= 0
    ) {
      todos = data.todos;
      lastId = data.lastId;
      hasStoredLastId = true;
    } else {
      throw new Error('Dữ liệu todos.json không hợp lệ.');
    }
  } catch {
    throw new Error('Dữ liệu todos.json không hợp lệ.');
  }

  const ids = new Set();
  let largestId = 0;
  for (const todo of todos) {
    if (
      todo === null ||
      typeof todo !== 'object' ||
      !Number.isSafeInteger(todo.id) ||
      todo.id < 1 ||
      ids.has(todo.id) ||
      typeof todo.title !== 'string' ||
      todo.title.trim().length === 0 ||
      typeof todo.done !== 'boolean' ||
      (todo.due !== undefined && !isValidDueDate(todo.due))
    ) {
      throw new Error('Dữ liệu todos.json không hợp lệ.');
    }

    ids.add(todo.id);
    largestId = Math.max(largestId, todo.id);
  }

  if (!hasStoredLastId) {
    lastId = largestId;
  } else if (lastId < largestId) {
    throw new Error('Dữ liệu todos.json không hợp lệ.');
  }

  return { todos, lastId };
}

function writeTodos(data) {
  const temporaryPath = `${dataPath}.${process.pid}.tmp`;

  try {
    fs.writeFileSync(temporaryPath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    fs.renameSync(temporaryPath, dataPath);
  } catch (error) {
    try {
      fs.unlinkSync(temporaryPath);
    } catch (cleanupError) {
      if (cleanupError.code !== 'ENOENT') {
        throw new Error(`Không ghi được dữ liệu và không xóa được tệp tạm: ${cleanupError.message}`);
      }
    }

    throw new Error(`Không ghi được dữ liệu: ${error.message}`);
  }
}

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

function run(args) {
  const [command, ...parameters] = args;

  if (command === 'add') {
    const hasDue = parameters.length === 3 && parameters[1] === '--due';
    if (
      (parameters.length !== 1 && !hasDue) ||
      parameters[0].trim().length === 0
    ) {
      throw new Error('Cách dùng: node todo.js add "<tên việc>" [--due YYYY-MM-DD]');
    }

    const due = hasDue ? parameters[2] : undefined;
    if (due !== undefined && !isValidDueDate(due)) {
      throw new Error('Hạn phải là ngày hợp lệ theo định dạng YYYY-MM-DD.');
    }

    const data = readTodos();
    const id = data.lastId + 1;
    if (!Number.isSafeInteger(id)) {
      throw new Error('Không thể cấp số mới cho việc.');
    }

    const title = parameters[0];
    const todo = { id, title, done: false };
    if (due !== undefined) {
      todo.due = due;
    }
    data.lastId = id;
    data.todos.push(todo);
    writeTodos(data);
    console.log(`Đã thêm #${id}: ${title}`);
    return;
  }

  if (command === 'list') {
    if (parameters.length !== 0) {
      throw new Error('Cách dùng: node todo.js list');
    }

    const { todos } = readTodos();
    if (todos.length === 0) {
      console.log('Chưa có việc nào.');
      return;
    }

    todos.sort((first, second) => first.id - second.id);
    for (const todo of todos) {
      const dueLabel = todo.due ? ` (hạn ${todo.due})` : '';
      console.log(`#${todo.id} [${todo.done ? 'x' : ' '}] ${todo.title}${dueLabel}`);
    }
    return;
  }

  if (command === 'done') {
    if (parameters.length !== 1 || !/^[1-9]\d*$/.test(parameters[0])) {
      throw new Error('Cách dùng: node todo.js done <số việc>');
    }

    const id = Number(parameters[0]);
    if (!Number.isSafeInteger(id)) {
      throw new Error('Số việc không hợp lệ.');
    }

    const data = readTodos();
    const todo = data.todos.find((item) => item.id === id);
    if (!todo) {
      throw new Error(`Không tìm thấy việc #${id}.`);
    }

    todo.done = true;
    writeTodos(data);
    console.log(`Đã xong #${id}: ${todo.title}`);
    return;
  }

  if (command === 'rename') {
    if (
      parameters.length !== 2 ||
      !/^[1-9]\d*$/.test(parameters[0]) ||
      parameters[1].trim().length === 0
    ) {
      throw new Error('Cách dùng: node todo.js rename <số việc> "<tên mới không rỗng>"');
    }

    const id = Number(parameters[0]);
    if (!Number.isSafeInteger(id)) {
      throw new Error('Số việc không hợp lệ.');
    }

    const data = readTodos();
    const todo = data.todos.find((item) => item.id === id);
    if (!todo) {
      throw new Error(`Không tìm thấy việc #${id}.`);
    }

    todo.title = parameters[1];
    writeTodos(data);
    console.log(`Đã đổi tên #${id}: ${todo.title}`);
    return;
  }

  if (command === 'delete') {
    if (parameters.length !== 1 || !/^[1-9]\d*$/.test(parameters[0])) {
      throw new Error('Cách dùng: node todo.js delete <số việc>');
    }

    const id = Number(parameters[0]);
    if (!Number.isSafeInteger(id)) {
      throw new Error('Số việc không hợp lệ.');
    }

    const data = readTodos();
    const index = data.todos.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new Error(`Không tìm thấy việc #${id}.`);
    }

    const [todo] = data.todos.splice(index, 1);
    writeTodos(data);
    console.log(`Đã xóa #${id}: ${todo.title}`);
    return;
  }

  throw new Error('Lệnh không hợp lệ. Dùng: add, list, done, rename, delete.');
}

try {
  run(process.argv.slice(2));
} catch (error) {
  fail(error.message);
}
