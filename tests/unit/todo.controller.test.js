const TodoController = require('../../controllers/todo.controller');
const TodoModel = require('../../models/todo.model');
const httpMocks = require('node-mocks-http');
const newTodo = require('../mock-data/new-todo.json');
const allTodos = require('../mock-data/all-todos.json');

TodoModel.create = jest.fn()
TodoModel.find = jest.fn()
TodoModel.findById = jest.fn()
TodoModel.findByIdAndUpdate = jest.fn()
TodoModel.findByIdAndDelete = jest.fn()

const todoId = "6b3640d4c1c51f04aa4b5002";

let req, res, next
beforeEach(() => { 
    req = httpMocks.createRequest();
    res = httpMocks.createResponse();
    next = jest.fn();
})

describe('TodoController.createTodo', () => {
    beforeEach(() => {
        req.body = newTodo;
    })

    it('should have a createTodo function', () => {
        expect(typeof TodoController.createTodo).toBe('function');
    })
    it('should call TodoModel.create', () => {
        req.body = newTodo;
        TodoController.createTodo(req, res, next)
        expect(TodoModel.create).toHaveBeenCalledWith(newTodo);
    })
    it('should return 201 response code', async () => {
        req.body = newTodo;
        await TodoController.createTodo(req, res, next)
        expect(res.statusCode).toBe(201);
        expect(res._isEndCalled()).toBeTruthy();
    })
    it('should return json body in response',  async () => {
        await TodoModel.create.mockReturnValue(newTodo);
        await TodoController.createTodo(req, res, next);
        expect(res._getJSONData()).toStrictEqual(newTodo);
    })
    it("should handle errors", async () => {
        const errorMessage = { message: "Done property missing" };
        TodoModel.create.mockRejectedValue(errorMessage);
        await TodoController.createTodo(req, res, next);
        expect(next).toHaveBeenCalledWith(errorMessage);
    })
})

describe('TodoController.getTodos', () => {
    it('should have a getTodos function', () => {
        expect(typeof TodoController.getTodos).toBe('function');
    })
    it('should call TodoModel.find({})', async () => {
        await TodoController.getTodos(req, res, next);
        expect(TodoModel.find).toHaveBeenCalledWith({});
    })
    it('should return response with status code 200 and all todos', async () => {
        TodoModel.find.mockReturnValue(allTodos);
        await TodoController.getTodos(req, res, next);
        expect(res.statusCode).toBe(200);
        expect(res._isEndCalled()).toBeTruthy();
        expect(res._getJSONData()).toStrictEqual(allTodos);
    })
    it('should pass getTodos errors to next', async () => {
        const error = new Error('Database query failed');
        TodoModel.find.mockRejectedValue(error);

        await TodoController.getTodos(req, res, next);

        expect(next).toHaveBeenCalledWith(error);
    })
})

describe('TodoController.getTodoById', () => {
    it('should have a getTodoById function', () => {
        expect(typeof TodoController.getTodoById).toBe('function');
    })
    it('should call TodoModel.findById with route parameters', async () => {
        req.params.todoId = "6b3640d4c1c51f04aa4b5002";
        await TodoController.getTodoById(req, res, next);
        expect(TodoModel.findById).toHaveBeenCalledWith("6b3640d4c1c51f04aa4b5002");
    })
    it('should return status code 200 and the todo as JSON', async () => {
        const todoId = "6b3640d4c1c51f04aa4b5002";
        req.params.todoId = todoId;
        TodoModel.findById.mockReturnValue(newTodo);

        await TodoController.getTodoById(req, res, next);

        expect(res.statusCode).toBe(200);
        expect(res._isEndCalled()).toBeTruthy();
        expect(res._getJSONData()).toStrictEqual(newTodo);
    })
    it('should handle errors', async () => {
        const errorMessage = { message: "Error finding todo" };
        const rejectedPromise = Promise.reject(errorMessage);
        TodoModel.findById.mockReturnValue(rejectedPromise);
        await TodoController.getTodoById(req, res, next);
        expect(next).toHaveBeenCalledWith(errorMessage);
    })
    it('should return 404 when item doesnt exist', async () => {
        TodoModel.findById.mockReturnValue(null);
        await TodoController.getTodoById(req, res, next);
        expect(res.statusCode).toBe(404);
        expect(res._isEndCalled()).toBeTruthy();
    })
})

describe('TodoController.updateTodo', () => {
    it('should have an updateTodo function', () => {
        expect(typeof TodoController.updateTodo).toBe('function');
    })
    it('should call TodoModel.findByIdAndUpdate', async () => {
        req.params.todoId = todoId;
        req.body = newTodo;
        await TodoController.updateTodo(req, res, next);
        expect(TodoModel.findByIdAndUpdate).toHaveBeenCalledWith(todoId, newTodo, { 
            new: true,
            useFindAndModify: false
        });
    })
    it('should return a response with json data and http code 200', async () => {
        req.params.todoId = todoId;
        req.body = newTodo;
        TodoModel.findByIdAndUpdate.mockReturnValue(newTodo);
        await TodoController.updateTodo(req, res, next);
        expect(res.statusCode).toBe(200);
        expect(res._isEndCalled()).toBeTruthy();
        expect(res._getJSONData()).toStrictEqual(newTodo);
    })
    it('should handle errors', async () => {
        const errorMessage = { message: "Error updating todo" };
        const rejectedPromise = Promise.reject(errorMessage);
        TodoModel.findByIdAndUpdate.mockReturnValue(rejectedPromise);
        await TodoController.updateTodo(req, res, next);
        expect(next).toHaveBeenCalledWith(errorMessage);
    })
    it('should return 404 when item doesnt exist', async () => {
        TodoModel.findByIdAndUpdate.mockReturnValue(null);
        await TodoController.updateTodo(req, res, next);
        expect(res.statusCode).toBe(404);
        expect(res._isEndCalled()).toBeTruthy();
    })
})

describe('TodoController.deleteTodo', () => {
    it('should have a deleteTodo function', () => {
        expect(typeof TodoController.deleteTodo).toBe('function');
    })
    it('should call TodoModel.findByIdAndDelete with the route parameter', async () => {
        req.params.todoId = todoId;

        await TodoController.deleteTodo(req, res, next);

        expect(TodoModel.findByIdAndDelete).toHaveBeenCalledWith(todoId);
    })
    it('should return status code 200 and the deleted todo as JSON', async () => {
        req.params.todoId = todoId;
        TodoModel.findByIdAndDelete.mockReturnValue(newTodo);

        await TodoController.deleteTodo(req, res, next);

        expect(res.statusCode).toBe(200);
        expect(res._isEndCalled()).toBeTruthy();
        expect(res._getJSONData()).toStrictEqual(newTodo);
    })
    it('should pass errors to next', async () => {
        const error = new Error('Error deleting todo');
        TodoModel.findByIdAndDelete.mockRejectedValue(error);

        await TodoController.deleteTodo(req, res, next);

        expect(next).toHaveBeenCalledWith(error);
    })
    it('should return 404 when item does not exist', async () => {
        TodoModel.findByIdAndDelete.mockReturnValue(null);

        await TodoController.deleteTodo(req, res, next);

        expect(res.statusCode).toBe(404);
        expect(res._isEndCalled()).toBeTruthy();
    })
})
