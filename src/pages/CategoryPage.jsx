import React from 'react';
import { useParams } from 'react-router-dom';
import { ShopPage } from './ShopPage';

export const CategoryPage = ({ categorySlug = null }) => {
  const params = useParams();
  const activeSlug = categorySlug || params.slug || 'all';

  return <ShopPage defaultCategory={activeSlug} />;
};
