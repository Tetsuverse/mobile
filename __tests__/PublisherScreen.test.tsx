import PublisherScreen from '@/app/(tabs)/two';
import { describe, expect, it } from '@jest/globals';
import { render } from '@testing-library/react-native';
import React from 'react';

describe('PublisherScreen (A Publisher)', () => {
  it('deve renderizar o manifesto e os pilares Engine First da Tetsuverse', async () => {
    const { getByText } = await render(React.createElement(PublisherScreen));

    expect(getByText('FORJADOS NO METAL')).toBeTruthy();
    expect(getByText('Engine First // C# Puro')).toBeTruthy();
    expect(getByText('Core White-Label & Netcode')).toBeTruthy();
    expect(getByText('Competitivo Sem Pay-to-Win')).toBeTruthy();
  });
});
