if (import.meta.main) {
	Deno.serve({ port: 8000 }, async (request) => {
		if (request.url.endsWith("/") || request.url.endsWith("/index.html") || request.url.includes("/?")) {
			try {
				const file = await Deno.open("./index.html", { read: true });
				return new Response(file.readable, {
					headers: { "Content-Type": "text/html" },
				});
			}catch (error) {
				return new Response("Error serving HTML file.\n" + error, { status: 500 });
			}
		}else if (request.url.includes("/src/")) {
			const file = await Deno.open(`./src/${request.url.split("/src/")[1]}`, { read: true });
			return new Response(file.readable);
		}

		return new Response("Not Found", { status: 404 });
	});

	console.log("Server running on http://localhost:8000/");
}
