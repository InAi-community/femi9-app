import type { ReactNode } from 'react';
import type { Post } from '@/data/content';
import { LockLine, Title, TopBar } from '@/ui';

/** Top of her private comment and chat. */
export const PostHead = ({ post, right }: { post: Post; right?: ReactNode }) => (
  <>
    <TopBar back="/community" right={right} />
    <Title small>{post.title}</Title>
    <LockLine left>Private: only you and the Femi9 team can see this</LockLine>
  </>
);

