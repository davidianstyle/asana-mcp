import { McpServer } from "@modelcontextprotocol/server";
import Asana from "asana";

export interface ServiceContext {
  apiClient: Asana.ApiClient;
}

export type RegisterTools = (server: McpServer, ctx: ServiceContext) => void;
