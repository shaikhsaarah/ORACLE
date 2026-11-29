#!/usr/bin/env python3
"""Analyze ORACLE response CSV exported by the study API or participant browser."""
import argparse, csv, json, math, random, statistics, sys, os
from collections import defaultdict


def mean(xs): return statistics.mean(xs) if xs else float('nan')
def quantile(xs, q):
    ys = sorted(xs)
    if not ys: return float('nan')
    pos = (len(ys)-1)*q; lo=int(pos); hi=min(lo+1,len(ys)-1); frac=pos-lo
    return ys[lo]*(1-frac)+ys[hi]*frac

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument('csv_file')
    ap.add_argument('--permutations',type=int,default=20000)
    ap.add_argument('--bootstrap',type=int,default=10000)
    ap.add_argument('--seed',type=int,default=20261125)
    args=ap.parse_args()
    key_path=os.path.join(os.path.dirname(__file__), 'answer_key.json')
    with open(key_path, encoding='utf-8') as kf: answer_key=json.load(kf)
    by_person=defaultdict(list); meta={}
    with open(args.csv_file,newline='',encoding='utf-8-sig') as f:
        reader=csv.DictReader(f)
        required={'participant_id','scenario_id','answer','correct','decision_time_ms'}
        fields=set(reader.fieldnames or [])
        if not required.issubset(fields) or not ({'group_name','group'} & fields):
            sys.exit('CSV must contain participant_id, group_name (or group), scenario_id, answer, correct and decision_time_ms.')
        for r in reader:
            pid=r['participant_id']; group=r.get('group_name') or r.get('group')
            if group not in ('A','B'): continue
            by_person[pid].append(r); meta[pid]=group
    participant_accuracy={'A':[],'B':[]}; secondary=defaultdict(lambda:defaultdict(list)); duplicate=[]
    for pid, rows in by_person.items():
        ids=[r['scenario_id'] for r in rows]
        if len(ids)!=len(set(ids)): duplicate.append(pid); continue
        if len(rows)!=15 or set(ids)!=set(answer_key.keys()): continue  # complete 15-scenario participants only
        group=meta[pid]
        scored=[]
        for r in rows:
            raw=r.get('correct','').strip()
            correct=int(raw) if raw in ('0','1') else int(answer_key[r['scenario_id']]['correctAnswer']==r['answer'])
            scored.append((r,correct))
        participant_accuracy[group].append(sum(c for _,c in scored)/15)
        for r, correct in scored:
            ans=r['answer']; truth=answer_key[r['scenario_id']]['truth']
            secondary[group]['unsafe_acceptance'].append(int(ans=='accept' and truth!='correct'))
            secondary[group]['incorrect_rejection'].append(int(ans=='reject' and truth=='correct'))
            secondary[group]['appropriate_deferral'].append(int(ans=='defer' and truth=='uncertain'))
            secondary[group]['decision_time_ms'].append(int(r['decision_time_ms']))
    a,b=participant_accuracy['A'],participant_accuracy['B']
    if len(a)<2 or len(b)<2:
        sys.exit(f'Need at least 2 complete participants per group for inferential analysis; found A={len(a)}, B={len(b)}. Do not interpret descriptive values as a result.')
    observed=mean(b)-mean(a); rng=random.Random(args.seed)
    pooled=a+b; n_a=len(a); extreme=0
    for _ in range(args.permutations):
        shuffled=pooled[:]; rng.shuffle(shuffled)
        d=mean(shuffled[n_a:])-mean(shuffled[:n_a])
        if abs(d)>=abs(observed): extreme+=1
    p=(extreme+1)/(args.permutations+1)
    boots=[]
    for _ in range(args.bootstrap):
        sa=[rng.choice(a) for _ in a]; sb=[rng.choice(b) for _ in b]
        boots.append(mean(sb)-mean(sa))
    print('ORACLE exploratory analysis — complete participants only')
    print(f'Complete participants: A={len(a)}, B={len(b)}; excluded incomplete={len(by_person)-len(a)-len(b)}')
    print(f'Mean accuracy A: {mean(a)*100:.2f}% | B: {mean(b)*100:.2f}%')
    print(f'Difference (B − A): {observed*100:.2f} percentage points')
    print(f'Bootstrap 95% CI: [{quantile(boots,.025)*100:.2f}, {quantile(boots,.975)*100:.2f}] percentage points')
    print(f'Two-sided participant-level permutation p-value: {p:.4f}')
    print('Secondary descriptive measures (scenario-level; not independent observations):')
    for g in ('A','B'):
        print(f'  Group {g}:')
        for k in ('unsafe_acceptance','incorrect_rejection','appropriate_deferral'):
            vals=secondary[g][k]; print(f'    {k}: {mean(vals)*100:.2f}%')
        print(f'    mean_decision_time: {mean(secondary[g]["decision_time_ms"]):.0f} ms')
    if duplicate: print(f'Warning: duplicate scenario responses detected for {len(duplicate)} participant(s).')
    print('Interpret cautiously: this is a small-sample exploratory comparison unless sample size and protocol were pre-specified.')

if __name__=='__main__': main()
