import csv

try:
    with open('routes.txt', newline='', encoding='utf-8') as f:
        reader = csv.DictReader(f, delimiter=',', quotechar='"')
        vehicle_dict = {}
        for row in reader:
            vehicle_dict[row['route_id']] = row['route_type']
        
    f.close()
    
    with open('vehicle_type_map.js', 'w', encoding='utf-8') as f_out:
        f_out.write('export const vehicleTypeMap = {\n')
        for route_id, route_type in vehicle_dict.items():
            f_out.write(f'    "{route_id}": {route_type},\n')
        f_out.write('};\n')
        f_out.write('export const DEFAULT_TYPE = "Unknown";')
        
    f_out.close()
    print("vehicle_type_map.js file has been created successfully.")
        
except FileNotFoundError:
    print("routes.txt file not found.")
    exit(1)
    