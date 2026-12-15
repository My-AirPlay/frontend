'use client';
import { useEffect, useRef } from 'react';

const AMPLIKA_ORIGIN = 'https://app.amplika.co';
const AMPLIKA_EMBED_URL = `${AMPLIKA_ORIGIN}/embed/f3e76db5f0473738bfb9af15`;

const SmartlinksPage = () => {
	const iframeRef = useRef<HTMLIFrameElement>(null);

	// The embed posts its content height so the iframe can grow without an inner scrollbar.
	useEffect(() => {
		const onMessage = (event: MessageEvent) => {
			if (event.origin !== AMPLIKA_ORIGIN || event.data?.type !== 'starlinks:resize') return;
			if (iframeRef.current) iframeRef.current.style.height = `${event.data.height}px`;
		};
		window.addEventListener('message', onMessage);
		return () => window.removeEventListener('message', onMessage);
	}, []);

	return (
		<div className="flex flex-col gap-6">
			<div>
				<h1 className="text-xl md:text-2xl font-semibold">Smartlinks</h1>
				<p className="text-sm text-muted-foreground">Create one link that sends fans to your music on every major platform.</p>
			</div>
			<iframe ref={iframeRef} id="starlinks-embed" src={AMPLIKA_EMBED_URL} title="Create a smartlink" width="100%" height={900} loading="lazy" allow="clipboard-write; web-share" className="w-full max-w-[1100px] rounded-2xl border-0" />
		</div>
	);
};

export default SmartlinksPage;
