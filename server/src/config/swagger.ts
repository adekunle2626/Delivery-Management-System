import swaggerAutogen from "swagger-autogen";

const doc = {
  info: {
    title: "Delivery Management System API",
    description: "API documentation for the Delivery Management System",
    version: "1.0.0",
  },
  host: process.env.RENDER_EXTERNAL_HOSTNAME || "localhost:5000",
  basePath: "/api",
  schemes: process.env.RENDER_EXTERNAL_HOSTNAME ? ["https"] : ["http"],
  securityDefinitions: {
    bearerAuth: {
      type: "apiKey",
      name: "Authorization",
      in: "header",
      description: "Enter: Bearer <token>",
    },
  },
};

const outputFile = "./swagger-output.json";
const endpointsFiles = [
  "./src/routes/authRoutes.ts",
  "./src/routes/driverRoutes.ts",
  "./src/routes/deliveryRoutes.ts",
  "./src/routes/assignmentRoutes.ts",
];

const generateSwaggerDocs = swaggerAutogen();

generateSwaggerDocs(outputFile, endpointsFiles, doc);

export default generateSwaggerDocs;
