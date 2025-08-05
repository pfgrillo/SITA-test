import { Observable, from, of } from 'rxjs';
import { map, mergeMap, catchError, toArray } from 'rxjs/operators';

function mergeWithConcurrency(MAX_CONCURRENCY = 4): Observable<Array<{ url: string, response: any }>> {
    const urls = [
        'https://api.sampleapis.com/countries/countries',
        'https://api.sampleapis.com/csscolornames/colors',
        'https://api.sampleapis.com/codingresources/codingResources',
        'https://api.sampleapis.com/coffee/hot',
    ];

    return from(urls).pipe(
        map((url, index) => ({ url, index })),
        mergeMap(({ url, index }) =>
            from(fetch(url)).pipe(
                map((response) => ({ url, index, response })),
                catchError((error) => of({ url, index, response: error }))
            )
            , MAX_CONCURRENCY),
        toArray(),
        map((results) =>
            results
                .sort((a, b) => a.index - b.index)
                .map(({ url, response }) => ({ url, response }))
        )
    );
}

// ---- jasmine tests ----
describe('mergeWithConcurrency', () => {
    it('should return 4 results for any given MAX_CONCURRENCY', (done) => {
        mergeWithConcurrency(2).subscribe(results => {
            expect(results.length).toBe(4);
            done();
        });
    });

    it('should return results with url and response', (done) => {
        mergeWithConcurrency(2).subscribe(results => {
            for (const result of results) {
                expect(result.url).toBeDefined();
                expect(result.response).toBeDefined();
            }
            done();
        });
    });

    it('should return results in urls input order', (done) => {
        const expectedOrder = [
            'https://api.sampleapis.com/countries/countries',
            'https://api.sampleapis.com/csscolornames/colors',
            'https://api.sampleapis.com/codingresources/codingResources',
            'https://api.sampleapis.com/coffee/hot',
        ];

        mergeWithConcurrency(2).subscribe(results => {
            const actualOrder = results.map(r => r.url);
            expect(actualOrder).toEqual(expectedOrder);
            done();
        });
    });

    it('should respect MAX_CONCURRENCY', (done) => {
        let activeRequests = 0;
        let maxConcurrentRequests = 0;

        spyOn(window, 'fetch').and.callFake(() => {
            activeRequests++;
            maxConcurrentRequests = Math.max(maxConcurrentRequests, activeRequests);

            return new Promise(resolve => {
                setTimeout(() => {
                    activeRequests--;
                    resolve(new Response(JSON.stringify({ data: 'test' })));
                }, 100);
            });
        });

        mergeWithConcurrency(2).subscribe({
            next: (results) => {
                expect(maxConcurrentRequests).toBeLessThanOrEqual(2);
                expect(maxConcurrentRequests).toBeGreaterThan(1);
                expect(results.length).toBe(4);
                done();
            }
        });
    });
});