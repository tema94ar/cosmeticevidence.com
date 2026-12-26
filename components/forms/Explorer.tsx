'use client';

import { useEffect, useId, useMemo, useState, type ReactNode } from 'react';
import type { IconName } from '@/lib/types';
import { Icon } from '@/components/ui/Icon';

export type ExplorerFilter = {
  name: string; // facet key, e.g. "topic"
  label: string; // accessible label
  type: 'select' | 'chips';
  allLabel: string;
  allIcon?: IconName;
  options: { value: string; label: string }[];
};

export type ExplorerItem = { id: string; facets: Record<string, string[]>; text: string; node: ReactNode };

/**
 * Search + filters (selects or chips) over a server-rendered list.
 * A link with `#<filter>-<value>` (e.g. /articles#format-case-studies) preselects a filter.
 * Markup carries data-* attributes so the static preview reuses the same behaviour.
 */
export function Explorer({
  filters,
  search,
  items,
  countLabel,
  showCount = false,
  clearLabel,
  emptyText,
  header,
  listClassName,
  itemClassName,
}: {
  filters: ExplorerFilter[];
  search?: { placeholder: string };
  items: ExplorerItem[];
  countLabel: [string, string];
  showCount?: boolean;
  clearLabel?: string;
  emptyText: string;
  header?: ReactNode;
  listClassName: string;
  itemClassName: string;
}) {
  const id = useId();
  const [state, setState] = useState<Record<string, string>>(() =>
    Object.fromEntries(filters.map((f) => [f.name, 'all'])),
  );
  const [q, setQ] = useState('');

  useEffect(() => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    const f = filters.find((x) => hash.startsWith(`${x.name}-`));
    const value = f && hash.slice(f.name.length + 1);
    if (f && f.options.some((o) => o.value === value)) setState((s) => ({ ...s, [f.name]: value! }));
  }, [filters]);

  const visible = useMemo(() => {
    const query = q.trim().toLowerCase();
    return new Set(
      items
        .filter(
          (i) =>
            filters.every((f) => state[f.name] === 'all' || (i.facets[f.name] ?? []).includes(state[f.name])) &&
            (!query || i.text.toLowerCase().includes(query)),
        )
        .map((i) => i.id),
    );
  }, [items, filters, state, q]);

  const set = (name: string, value: string) => setState((s) => ({ ...s, [name]: value }));

  return (
    <div className="explorer" data-explorer>
      <div className="explorer__bar">
        {search && (
          <div className="search search--box">
            <label htmlFor={`${id}-q`} className="sr-only">
              {search.placeholder}
            </label>
            <Icon name="search" size={18} className="search__icon" />
            <input
              id={`${id}-q`}
              type="search"
              className="search__input"
              placeholder={search.placeholder}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              data-search
            />
          </div>
        )}
        {filters.some((f) => f.type === 'select') && (
          <span className="explorer__filter-icon">
            <Icon name="filter" size={20} />
          </span>
        )}
        {filters.map((f) =>
          f.type === 'select' ? (
            <div key={f.name} className="filter-select">
              <label htmlFor={`${id}-${f.name}`} className="sr-only">
                {f.label}
              </label>
              <select
                id={`${id}-${f.name}`}
                className="input select"
                value={state[f.name]}
                onChange={(e) => set(f.name, e.target.value)}
                data-filter={f.name}
                data-selected={state[f.name] !== 'all' ? 'true' : undefined}
              >
                <option value="all">{f.allLabel}</option>
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div key={f.name} className="chips" role="group" aria-label={f.label} data-filter={f.name}>
              {[{ value: 'all', label: f.allLabel, icon: f.allIcon }, ...f.options].map((o: { value: string; label: string; icon?: IconName }) => (
                <button
                  key={o.value}
                  type="button"
                  className="chip ce-filter"
                  aria-pressed={state[f.name] === o.value}
                  data-value={o.value}
                  onClick={() => set(f.name, o.value)}
                >
                  {o.icon && <Icon name={o.icon} size={18} />}
                  {o.label}
                </button>
              ))}
            </div>
          ),
        )}
      </div>

      {header}

      <div className={showCount || clearLabel ? 'explorer__status' : undefined}>
        <p
          className={showCount ? 'explorer__count' : 'sr-only'}
          aria-live="polite"
          data-count
          data-labels={countLabel.join('|')}
        >
          {visible.size} {visible.size === 1 ? countLabel[0] : countLabel[1]}
        </p>
        {clearLabel && (
          <button
            type="button"
            className="text-action"
            data-clear
            hidden={q === '' && filters.every((f) => state[f.name] === 'all')}
            onClick={() => {
              setQ('');
              setState(Object.fromEntries(filters.map((f) => [f.name, 'all'])));
            }}
          >
            {clearLabel}
          </button>
        )}
      </div>

      <ul className={listClassName}>
        {items.map((i) => (
          <li
            key={i.id}
            className={itemClassName}
            hidden={!visible.has(i.id)}
            data-item
            {...Object.fromEntries(Object.entries(i.facets).map(([k, v]) => [`data-f-${k}`, v.join(' ')]))}
            data-text={i.text.toLowerCase()}
          >
            {i.node}
          </li>
        ))}
      </ul>
      <p className="explorer__empty" hidden={visible.size > 0} data-empty>
        {emptyText}
      </p>
    </div>
  );
}
