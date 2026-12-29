// The API description shown at /api-docs. Update it when you change a route.

// ---------- Small helpers, so the routes below stay short ----------
const ref = (name) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema) => ({ "application/json": { schema } });
const ok = (description, schema) => ({ description, content: json(schema) });
// "message" is the example text shown in the docs
const error = (description, message) => ({
  description,
  content: { "application/json": { schema: ref("Error"), example: { error: message } } },
});
const body = (name) => ({ required: true, content: json(ref(name)) });

// Every route can return these
const common = {
  429: error("Too many requests (limit: 100 per minute)", "Too many requests, please try again later"),
  500: error("Something went wrong", "Something went wrong"),
};
// Routes that read a JSON body can also return these
const tooLarge = { 413: error("The JSON body is larger than 100 KB", "request entity too large") };
const badName = {
  400: error("The name is missing, empty or too long, or the JSON is invalid", "name is required"),
};

const idParam = {
  name: "id",
  in: "path",
  required: true,
  description: "MongoDB id",
  schema: { type: "string", example: "507f1f77bcf86cd799439011" },
};

const id = { type: "string", example: "507f1f77bcf86cd799439011" };
const timestamps = {
  createdAt: { type: "string", format: "date-time" },
  updatedAt: { type: "string", format: "date-time" },
};

module.exports = {
  openapi: "3.0.3",
  info: {
    title: "Todo API",
    version: "1.0.0",
    description: "A simple todo REST API. There is no login yet.",
  },
  servers: [{ url: "/", description: "This server" }],
  tags: [{ name: "Todos" }, { name: "Categories" }],

  // ---------- Routes ----------
  paths: {
    "/todos": {
      get: {
        tags: ["Todos"],
        summary: "List all todos",
        responses: { 200: ok("All todos", { type: "array", items: ref("Todo") }), ...common },
      },
      post: {
        tags: ["Todos"],
        summary: "Create a todo",
        requestBody: body("NewTodo"),
        responses: {
          201: ok("The new todo", ref("Todo")),
          400: error("The title is missing, the category is unknown, or the data is invalid", "title is required"),
          ...tooLarge,
          ...common,
        },
      },
    },
    "/todos/{id}": {
      parameters: [idParam],
      put: {
        tags: ["Todos"],
        summary: "Change a todo",
        description: "Send only the fields you want to change.",
        requestBody: body("TodoChanges"),
        responses: {
          200: ok("The updated todo", ref("Todo")),
          400: error("The category is unknown, or the data is invalid", "Unknown category"),
          404: error("No todo has this id, or the id is invalid", "Todo not found"),
          ...tooLarge,
          ...common,
        },
      },
      delete: {
        tags: ["Todos"],
        summary: "Delete a todo",
        responses: {
          204: { description: "Deleted" },
          404: error("No todo has this id, or the id is invalid", "Todo not found"),
          ...common,
        },
      },
    },
    "/categories": {
      get: {
        tags: ["Categories"],
        summary: "List all categories",
        responses: {
          200: ok("All categories", { type: "array", items: ref("Category") }),
          ...common,
        },
      },
      post: {
        tags: ["Categories"],
        summary: "Create a category",
        requestBody: body("CategoryName"),
        responses: {
          201: ok("The new category", ref("Category")),
          ...badName,
          ...tooLarge,
          ...common,
        },
      },
    },
    "/categories/{id}": {
      parameters: [idParam],
      put: {
        tags: ["Categories"],
        summary: "Rename a category",
        description: "Also updates the todos that use it.",
        requestBody: body("CategoryName"),
        responses: {
          200: ok("The renamed category", ref("Category")),
          404: error("No category has this id, or the id is invalid", "Category not found"),
          409: error("The default category (Personal) can't be renamed", "The default category can't be renamed"),
          ...badName,
          ...tooLarge,
          ...common,
        },
      },
      delete: {
        tags: ["Categories"],
        summary: "Delete a category",
        responses: {
          204: { description: "Deleted" },
          404: error("No category has this id, or the id is invalid", "Category not found"),
          409: error(
            "It is the default category (Personal), or todos still use it",
            "This category is used by one or more todos"
          ),
          ...common,
        },
      },
    },
  },

  // ---------- Data shapes ----------
  components: {
    schemas: {
      Todo: {
        type: "object",
        properties: {
          _id: id,
          title: { type: "string", example: "Buy milk" },
          completed: { type: "boolean", example: false },
          category: { type: "string", example: "Personal" },
          ...timestamps,
          __v: { type: "integer", example: 0 },
        },
      },
      NewTodo: {
        type: "object",
        required: ["title"],
        properties: {
          title: { type: "string", minLength: 1, example: "Buy milk" },
          category: {
            type: "string",
            description: "Name of a saved category (case-sensitive). Leave it out to use Personal.",
          },
        },
        example: { title: "Buy milk", category: "Personal" },
      },
      TodoChanges: {
        type: "object",
        properties: {
          title: { type: "string" },
          completed: { type: "boolean" },
          category: { type: "string", description: "Name of a saved category (case-sensitive)" },
        },
        example: { completed: true },
      },
      Category: {
        type: "object",
        properties: {
          _id: id,
          name: { type: "string", example: "Work" },
          ...timestamps,
          __v: { type: "integer", example: 0 },
        },
      },
      CategoryName: {
        type: "object",
        required: ["name"],
        properties: { name: { type: "string", minLength: 1, maxLength: 50, example: "Study" } },
      },
      Error: {
        type: "object",
        required: ["error"],
        properties: { error: { type: "string", example: "Something went wrong" } },
      },
    },
  },
};
