'use client';

import React, { useState } from 'react';
import moment from 'moment';
import { ArrowRight, History } from 'lucide-react';
import { Badge } from '@/components/ui';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { ReleaseChangeEntry, ReleaseFieldChange, useReleaseChanges } from '../api/reviewQueue';

const DATE_FIELDS = new Set(['releaseDate', 'originalReleaseDate']);
const COVER_FIELDS = new Set(['mediaCoverArtUrl', 'mediaDirCoverArtUrl']);

const Empty = () => <span className="text-muted-foreground italic">empty</span>;

/** A changed value, as an admin would want to read it. */
const Value = ({ change, side }: { change: ReleaseFieldChange; side: 'from' | 'to' }) => {
	const value = change[side];
	const url = side === 'from' ? change.fromUrl : change.toUrl;

	if (value === null || value === undefined) return <Empty />;

	if (COVER_FIELDS.has(change.field)) {
		return url ? (
			<a href={url} target="_blank" rel="noreferrer" title="Open full size">
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img src={url} alt={side === 'from' ? 'Previous cover' : 'New cover'} className="size-24 rounded object-cover border border-border" />
			</a>
		) : (
			<span className="text-muted-foreground">File unavailable</span>
		);
	}
	if (change.isFile) {
		return url ? <audio controls preload="none" src={url} className="h-8 max-w-full" /> : <span className="text-muted-foreground">File unavailable</span>;
	}
	if (DATE_FIELDS.has(change.field) && typeof value === 'string') return <>{moment(value).format('D MMM YYYY')}</>;
	if (Array.isArray(value)) return <>{value.join(', ')}</>;
	if (change.field === 'lyrics' || change.field === 'description') {
		return <span className="whitespace-pre-wrap line-clamp-6">{String(value)}</span>;
	}
	return <>{String(value)}</>;
};

const ChangeRow = ({ change }: { change: ReleaseFieldChange }) => (
	<li className="grid grid-cols-1 sm:grid-cols-[9rem_1fr] gap-1 sm:gap-3 py-2 border-t border-border first:border-t-0">
		<p className="text-xs text-muted-foreground pt-0.5">{change.label}</p>
		<div className="flex flex-wrap items-center gap-2 text-sm min-w-0 break-words">
			<span className="line-through decoration-muted-foreground/60 opacity-70 min-w-0">
				<Value change={change} side="from" />
			</span>
			<ArrowRight size={14} className="shrink-0 text-muted-foreground" />
			<span className="font-medium min-w-0">
				<Value change={change} side="to" />
			</span>
		</div>
	</li>
);

const Entry = ({ entry }: { entry: ReleaseChangeEntry }) => (
	<div className={cn('rounded-lg border p-3', entry.sinceReview ? 'border-amber-500/60 bg-amber-500/5' : 'border-border')}>
		<div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mb-1">
			<span title={moment(entry.createdAt).format('D MMM YYYY, HH:mm')}>{moment(entry.createdAt).fromNow()}</span>
			{entry.trackTitle && (
				<>
					<span>·</span>
					<span>
						Track: <span className="text-foreground">{entry.trackTitle}</span>
					</span>
				</>
			)}
			{entry.reviewStatusBefore && entry.reviewStatusBefore !== 'pending' && (
				<>
					<span>·</span>
					<span>edited while {entry.reviewStatusBefore}</span>
				</>
			)}
		</div>
		<ul>
			{entry.changes.map(c => (
				<ChangeRow key={c.field} change={c} />
			))}
		</ul>
	</div>
);

/**
 * What the artist changed after submitting the release. Edits since the last
 * review decision are highlighted and shown first; older ones are folded away.
 */
const ReleaseChanges: React.FC<{ releaseId: string; hideWhenEmpty?: boolean }> = ({ releaseId, hideWhenEmpty = false }) => {
	const { data, isLoading, isError } = useReleaseChanges(releaseId);
	const [showOlder, setShowOlder] = useState(false);

	if (isLoading) return <Skeleton className="h-24 w-full" />;
	if (isError) return <p className="text-sm text-destructive">Couldn’t load the change history.</p>;

	const entries = data?.entries ?? [];
	if (entries.length === 0) {
		return hideWhenEmpty ? null : <p className="text-sm text-muted-foreground">The artist hasn’t edited this release since submitting it.</p>;
	}

	const recent = entries.filter(e => e.sinceReview);
	const older = entries.filter(e => !e.sinceReview);

	return (
		<section className="space-y-2">
			<div className="flex flex-wrap items-center gap-2">
				<History size={16} />
				<h3 className="text-sm font-medium">Artist changes</h3>
				{recent.length > 0 && (
					<Badge variant="outline" className="border-amber-500/60 text-amber-600 dark:text-amber-400">
						{recent.length} since {data?.lastReviewedAt ? 'last review' : 'submission'}
					</Badge>
				)}
			</div>
			{recent.map(e => (
				<Entry key={e.id} entry={e} />
			))}
			{older.length > 0 && (
				<>
					<button type="button" className="text-xs text-primary hover:underline" onClick={() => setShowOlder(v => !v)}>
						{showOlder ? 'Hide' : 'Show'} {older.length} earlier edit{older.length === 1 ? '' : 's'} (before {data?.lastReviewedAt ? moment(data.lastReviewedAt).format('D MMM YYYY') : 'review'})
					</button>
					{showOlder && older.map(e => <Entry key={e.id} entry={e} />)}
				</>
			)}
		</section>
	);
};

export default ReleaseChanges;
