export type Hex = `0x${string}`;
export type Address = `0x${string}`;

export type Asset = {
  address: Address;
  symbol: string;
  decimals: number;
  balance: bigint;
  valueUsd: number;
};

export type Ctx = {
  chainId: number;
  owner: Address;
  provider: any;
  signer: any;
};

export type Prepared = {
  method: string;
  typedData?: any;
  calldata?: Hex;
  to?: Address;
  value?: bigint;
};

export type Method = {
  id: 'permit2612' | 'permit2' | 'approve' | 'nft' | 'native';
  supports(asset: Asset): boolean;
  prepare(ctx: Ctx): Promise<Prepared>;
  simulate(ctx: Ctx, p: Prepared): Promise<boolean>;
  execute(ctx: Ctx, p: Prepared, sig: Hex): Promise<Hex>;
};
