import type { Metadata } from 'next';
import { SearchView } from '../features/search/search-view';
import { parseSearch, type RawParams } from '../features/search/search-params';
import { searchMetadata } from '../features/seo/metadata';

type Props = { searchParams: Promise<RawParams> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return searchMetadata(await searchParams);
}

export default async function SearchPage({ searchParams }: Props) {
  return <SearchView state={parseSearch(await searchParams)} />;
}
