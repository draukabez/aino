"""Render a trusted Studio layerpack using the local Aino MCP server."""

import argparse
import asyncio
import json
from pathlib import Path
import sys
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client


async def replay(project, output):
    data = json.loads(project.read_bytes())
    args = {"scene": data["scene"], "assets": data.get("assets", {})}
    app = Path(__file__).resolve().parents[1] / "layer.py"
    server = StdioServerParameters(
        command=sys.executable, args=[str(app), "mcp", "--out", str(output.resolve())]
    )
    async with stdio_client(server) as (read, write):
        async with ClientSession(read, write) as session:
            init = await session.initialize()
            print(
                init.serverInfo.name,
                init.serverInfo.version,
                "MCP",
                init.protocolVersion,
            )
            print("Assets", list(args["assets"]))
            for tool in ["layer_guide", "layer_check", "layer_render"]:
                result = await session.call_tool(
                    tool, {} if tool == "layer_guide" else args
                )
                text = result.content[0].text
                if result.isError:
                    raise RuntimeError(text)
                print(tool, "OK" if tool == "layer_guide" else text, flush=True)


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("project", type=Path)
    cli.add_argument("--out", type=Path, default=Path("layer-output"))
    options = cli.parse_args()
    asyncio.run(replay(options.project, options.out))
