import { McpServer } from "@modelcontextprotocol/server";
import Asana from "asana";
import { z } from "zod";
import { ServiceContext } from "../../types.js";
import { textResult } from "../../utils/formatting.js";
import { withErrorHandling } from "../../utils/errors.js";
import { limitParam, offsetParam, paginationOpts, pagedResult } from "../../utils/pagination.js";

export function registerTagsTools(server: McpServer, ctx: ServiceContext): void {
  const tags = () => new Asana.TagsApi(ctx.apiClient);

  server.registerTool(
    "asana_get_tags_for_workspace",
    {
      description: "List tags in a workspace",
      inputSchema: z.object({
        workspace: z.string().describe("Workspace GID"),
        limit: limitParam,
        offset: offsetParam,
      }),
    },
    withErrorHandling(async ({ workspace, limit, offset }) => {
      const res = await tags().getTagsForWorkspace(workspace, paginationOpts(limit, offset));
      return textResult(pagedResult(res));
    })
  );

  server.registerTool(
    "asana_get_tags_for_task",
    {
      description: "List tags on a task",
      inputSchema: z.object({
        task_id: z.string().describe("Task GID"),
      }),
    },
    withErrorHandling(async ({ task_id }) => {
      const res = await tags().getTagsForTask(task_id, {});
      return textResult(res.data);
    })
  );

  server.registerTool(
    "asana_get_tag",
    {
      description: "Get details of a tag",
      inputSchema: z.object({
        tag_id: z.string().describe("Tag GID"),
      }),
    },
    withErrorHandling(async ({ tag_id }) => {
      const res = await tags().getTag(tag_id, {});
      return textResult(res.data);
    })
  );

  server.registerTool(
    "asana_create_tag_for_workspace",
    {
      description: "Create a new tag in a workspace",
      inputSchema: z.object({
        workspace: z.string().describe("Workspace GID"),
        name: z.string().describe("Tag name"),
        color: z.string().optional().describe("Tag color"),
      }),
    },
    withErrorHandling(async ({ workspace, name, color }) => {
      const res = await tags().createTagForWorkspace({ data: { name, color } }, workspace);
      return textResult(res.data);
    })
  );

  server.registerTool(
    "asana_update_tag",
    {
      description: "Update a tag's name or color",
      inputSchema: z.object({
        tag_id: z.string().describe("Tag GID"),
        name: z.string().optional().describe("New tag name"),
        color: z.string().optional().describe("New tag color"),
      }),
    },
    withErrorHandling(async ({ tag_id, ...updates }) => {
      const res = await tags().updateTag({ data: updates }, tag_id);
      return textResult(res.data);
    })
  );

  server.registerTool(
    "asana_delete_tag",
    {
      description: "Delete a tag",
      inputSchema: z.object({
        tag_id: z.string().describe("Tag GID to delete"),
      }),
    },
    withErrorHandling(async ({ tag_id }) => {
      await tags().deleteTag(tag_id);
      return textResult({ ok: true, deleted: tag_id });
    })
  );
}
