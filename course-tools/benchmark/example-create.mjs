// Example HTTP interface. Adapt the route, payload and checks to your tracker.
export async function executeCreate(
  baseUrl,
  workspaceIds,
  operation,
  { signal },
) {
  if (operation.kind !== "create")
    throw new Error("Expected a create operation.");
  const workspaceId = workspaceIds.get(operation.workspaceKey);
  if (workspaceId === undefined) {
    throw new Error(`Unknown fixture workspace: ${operation.workspaceKey}`);
  }

  const url = new URL(
    `/workspaces/${encodeURIComponent(workspaceId)}/items`,
    baseUrl,
  );
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title: operation.title, actor: operation.actor }),
    signal,
  });
  if (response.status !== 201)
    throw new Error(`Create returned HTTP ${response.status}.`);

  const item = await response.json();
  if (
    typeof item?.id !== "string" ||
    !item.id.trim() ||
    item.workspaceId !== workspaceId ||
    item.title !== operation.title ||
    item.createdBy !== operation.actor ||
    item.state !== "open"
  ) {
    throw new Error("Creation receipt did not match the requested item.");
  }
  return { outcome: "valid" };
}
